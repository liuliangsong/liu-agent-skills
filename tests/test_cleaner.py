import contextlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

SCRIPTS = Path(__file__).resolve().parents[1] / "skills/computer-cleaner/scripts"
sys.path.insert(0,str(SCRIPTS))
import cleaner
import engines
import inventory as inv
import ledger


class CleanerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / "机器 Temp"
        self.root.mkdir()
        self.state = self.root.parent / "state"
        self.db = ledger.connect(self.state)
        self.addCleanup(self.db.close)
        mock = patch.object(inv,"temp_root",return_value=self.root)
        mock.start()
        self.addCleanup(mock.stop)
        self.old = self.file("候选.tmp",b"OLD")
        self.young = self.file("新.tmp",b"new",False)
        self.protected = self.file("资料.docx",b"KEEP")

    def file(self,name,data,old=True):
        p = self.root / name
        p.parent.mkdir(exist_ok=True,parents=True)
        p.write_bytes(data)
        if old:
            ts=time.time()-30*86400
            os.utime(p,(ts,ts))
        return p

    def inventory(self):
        data=inv.scan([self.root],self.state)
        sid=ledger.save(self.db,data)
        return sid,{Path(r["path"]).name:r for r in data["rows"]}

    def plan(self,sid,action,item):
        return ledger.make_plan(self.db,sid,action,[item])

    def act(self,plan):
        return ledger.execute(self.db,self.state,plan["plan"],plan["confirmation"])

    def test_duplicates_and_protected_files(self):
        other=self.file("相同.bin",b"KEEP")
        data=inv.scan([self.root,self.root],self.state,duplicates=True)
        self.assertEqual(data["files"],4)
        self.assertEqual(set(data["duplicates"][0]["paths"]),{str(other),str(self.protected)})
        self.assertFalse(next(r for r in data["rows"] if r["path"]==str(other))["eligible"])
        _, rows=self.inventory()
        self.assertFalse(rows[self.young.name]["eligible"])

    def test_budget_and_scope(self):
        data=inv.scan([self.root],self.state,limit=1)
        self.assertIn("扫描预算已满",data["skips"])
        with self.assertRaises(ValueError):
            inv.scan([self.state],self.state)

    def test_parser_and_html_escaping(self):
        groups=list(engines.cz_groups({"4096":{"hash":[{"path":"A"},{"path":"B"}]}}))
        self.assertEqual(len(groups[0]),2)
        html=self.root.parent/"demo.html"
        d=cleaner.demo()
        d["analysis"]="</script><script>alert(42)</script>"
        cleaner.report(d,html)
        self.assertNotIn(d["analysis"],html.read_text(encoding="utf-8"))
        with self.assertRaises(FileExistsError):
            cleaner.report(d,html)

    @unittest.skipUnless(os.name=="nt","Windows executor")
    def test_quarantine_retry_restore_and_purge(self):
        sid,rows=self.inventory()
        item=rows[self.old.name]["id"]
        with self.assertRaises(ValueError):
            self.plan(sid,"quarantine",rows[self.protected.name]["id"])
        q=self.plan(sid,"quarantine",item)
        with self.assertRaises(ValueError):
            ledger.execute(self.db,self.state,q["plan"],"incorrect")
        self.assertEqual(self.act(q)["results"][0]["result"],"done")
        self.assertFalse(self.old.exists())
        self.assertTrue(self.act(q)["results"][0]["replayed"])
        self.old.write_bytes(b"conflict")
        restore=self.plan(sid,"restore",item)
        self.assertEqual(self.act(restore)["results"][0]["result"],"skipped")
        self.assertEqual(self.old.read_bytes(),b"conflict")
        self.old.rename(self.root/"user-created.bin")
        self.assertEqual(self.act(self.plan(sid,"restore",item))["results"][0]["result"],"done")
        self.assertEqual(self.old.read_bytes(),b"OLD")
        sid,rows=self.inventory()
        item=rows[self.old.name]["id"]
        self.assertEqual(self.act(self.plan(sid,"quarantine",item))["results"][0]["result"],"done")
        purge=self.plan(sid,"purge",item)
        self.assertEqual(self.act(purge)["results"][0]["result"],"done")
        self.assertFalse(ledger.slot(self.state,sid,item).exists())
        self.assertEqual(self.protected.read_bytes(),b"KEEP")
        self.assertGreater(len(ledger.trail(self.db,sid)),2)

    @unittest.skipUnless(os.name=="nt","Windows executor")
    def test_changed_expired_and_hardlinks(self):
        self.file("linked.tmp",b"linked")
        os.link(self.root/"linked.tmp",self.root/"linked2.tmp")
        sid,rows=self.inventory()
        self.assertFalse(next(r for r in rows.values() if "linked" in r["path"])["eligible"])
        q=self.plan(sid,"quarantine",rows[self.old.name]["id"])
        self.old.rename(self.root/"before.bin")
        self.file(self.old.name,b"NEW")
        self.assertEqual(self.act(q)["results"][0]["result"],"skipped")
        self.assertEqual(self.old.read_bytes(),b"NEW")
        sid,rows=self.inventory()
        q=self.plan(sid,"quarantine",rows[self.old.name]["id"])
        self.db.execute("UPDATE plans SET expires=0 WHERE id=?",(q["plan"],))
        with self.assertRaises(ValueError):
            self.act(q)
        self.assertTrue(self.old.exists())

    @unittest.skipUnless(os.name=="nt","Windows junction")
    def test_junction_is_skipped(self):
        outside=self.root.parent/"outside"
        outside.mkdir()
        (outside/"untouchable.tmp").write_bytes(b"KEEP")
        junction=self.root/"linked-dir"
        proc=subprocess.run(["cmd","/d","/c","mklink","/J",str(junction),str(outside)],capture_output=True)
        self.assertEqual(proc.returncode,0,proc.stderr)
        data=inv.scan([self.root],self.state)
        self.assertEqual(data["files"],3)
        self.assertIn("链接或脱机文件",data["skips"])
        with self.assertRaises(ValueError):
            inv.scan([junction],self.state)

    @unittest.skipUnless(os.name=="nt","Windows rules")
    def test_firefox_and_npm_scope(self):
        with patch.object(inv,"local_data",return_value=self.root):
            name = "A"*40
            f = self.file("Mozilla/Firefox/Profiles/p/cache2/entries/"+name,b"cache")
            n = self.file("npm-cache/_logs/2025-01-01-debug-0.log",b"log")
            cookie = self.file("Mozilla/Firefox/Profiles/p/cookies.sqlite",b"KEEP")
            self.file("workspace/npm-cache/_logs/old-debug-0.log",b"KEEP")
            older=time.time()-40*86400
            for p in (f,n):
                os.utime(p,(older,older))
            sid,rows=self.inventory()
            self.assertTrue(rows[name]["eligible"])
            self.assertTrue(rows[n.name]["eligible"])
            self.assertFalse(rows[cookie.name]["eligible"])
            self.assertFalse(rows["old-debug-0.log"]["eligible"])
            self.assertEqual(self.act(self.plan(sid,"quarantine",rows[name]["id"]))["results"][0]["result"],"done")
            self.assertEqual(cookie.read_bytes(),b"KEEP")

    @unittest.skipUnless(os.name=="nt","Windows recovery")
    def test_interrupted_move_reconciles(self):
        sid,rows=self.inventory()
        item=rows[self.old.name]["id"]
        q=self.plan(sid,"quarantine",item)
        real_change=ledger.change
        def interrupt_after_move(*args):
            real_change(*args)
            raise KeyboardInterrupt()
        with patch.object(ledger,"change",side_effect=interrupt_after_move):
            with self.assertRaises(KeyboardInterrupt):
                self.act(q)
        self.assertFalse(self.old.exists())
        self.assertEqual(self.act(q)["results"][0]["result"],"done")
        self.assertEqual(self.act(self.plan(sid,"restore",item))["results"][0]["result"],"done")

    @unittest.skipUnless(os.name=="nt","Windows share modes")
    def test_locked_file_stays_in_place(self):
        from winfiles import opened
        sid,rows=self.inventory()
        q=self.plan(sid,"quarantine",rows[self.old.name]["id"])
        with opened(self.old,0x80000000,1,0):
            self.assertEqual(self.act(q)["results"][0]["result"],"skipped")
        self.assertEqual(self.old.read_bytes(),b"OLD")


if __name__=="__main__":
    unittest.main()

