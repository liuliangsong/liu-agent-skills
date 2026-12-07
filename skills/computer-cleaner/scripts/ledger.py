"""SQLite inventory, immutable selections and a recoverable file-operation journal."""
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import sqlite3
import time
from contextlib import contextmanager

import inventory as inv
from winfiles import change


def connect(state):
    # Check each existing ancestor before creating anything.
    for p in [*reversed(state.parents), state]:
        if p.exists() or p.is_symlink():
            inv.guarded(p)
    state.mkdir(parents=True, exist_ok=True, mode=0o700)
    for leaf in ("ledger.sqlite3", "ledger.sqlite3-journal", "ledger.sqlite3-wal", "ledger.sqlite3-shm"):
        p = state / leaf
        if p.exists() or p.is_symlink():
            inv.guarded(p)
    db = sqlite3.connect(state / "ledger.sqlite3", isolation_level=None, timeout=8)
    db.row_factory = sqlite3.Row
    db.executescript("""
        CREATE TABLE IF NOT EXISTS scans(id TEXT PRIMARY KEY, stamp INTEGER, data TEXT);
        CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY, scan TEXT, action TEXT, ids TEXT, expires INTEGER);
        CREATE TABLE IF NOT EXISTS slots(scan TEXT, item TEXT, status TEXT, PRIMARY KEY(scan,item));
        CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY, stamp INTEGER, plan TEXT, item TEXT,
            action TEXT, outcome TEXT, detail TEXT, bytes INTEGER);
    """)
    return db


@contextmanager
def transaction(db):
    db.execute("BEGIN IMMEDIATE")
    try:
        yield
        db.commit()
    except BaseException:
        db.rollback()
        raise


def save(db, data):
    sid = secrets.token_hex(8)
    data.update(id=sid, stamp=int(time.time()))
    db.execute("INSERT INTO scans VALUES(?,?,?)", (sid, data["stamp"], json.dumps(data, ensure_ascii=False)))
    return sid


def load(db, sid):
    row = db.execute("SELECT data FROM scans WHERE id=?", (sid,)).fetchone()
    if not row:
        raise ValueError("找不到扫描记录")
    return json.loads(row[0])


def summary(data):
    return {k: data[k] for k in ("id", "stamp", "files", "roots", "categories", "eligible_bytes",
                                "skips", "volumes", "partial", "protected") if k in data}


def unavailable_for_quarantine(db, sid):
    return {row[0] for row in db.execute(
        "SELECT item FROM slots WHERE scan=? AND status != 'original'", (sid,))}


def trail(db, sid):
    return [dict(r) for r in db.execute("""
        SELECT a.* FROM audit a JOIN plans p ON p.id=a.plan
        WHERE p.scan=? ORDER BY seq DESC LIMIT 200""", (sid,))]


def history(db, data):
    found = []
    for r in db.execute("SELECT data FROM scans WHERE stamp<=? ORDER BY stamp DESC,rowid DESC LIMIT 100", (data["stamp"],)):
        other = json.loads(r[0])
        if other["roots"] == data["roots"]:
            found.append({"stamp": other["stamp"], "bytes": other["eligible_bytes"], "free":
                          sum(v["free"] for v in other["volumes"].values())})
        if len(found) == 20:
            break
    return found[::-1]


def selected(db, sid, ids):
    rows = {r["id"]: r for r in load(db, sid)["rows"]}
    if not ids or len(set(ids)) != len(ids) or any(i not in rows for i in ids):
        raise ValueError("请提供本次扫描中互不重复的候选 ID")
    items = [rows[i] for i in ids]
    if any(not r["eligible"] for r in items):
        raise ValueError("选区包含只读规则")
    return items


def slot(state, sid, item):
    if not re.fullmatch("[a-f0-9]{16}", sid) or not re.fullmatch("F[1-9][0-9]*", item):
        raise ValueError("非法隔离标识")
    return state / "vault" / (sid + "-" + item)


def status(db, sid, item):
    row = db.execute("SELECT status FROM slots WHERE scan=? AND item=?", (sid, item)).fetchone()
    return row[0] if row else "original"


def set_status(db, sid, item, value):
    db.execute("INSERT OR REPLACE INTO slots VALUES(?,?,?)", (sid, item, value))


def make_plan(db, sid, action, ids):
    items = selected(db, sid, ids)
    required = "original" if action == "quarantine" else "quarantined"
    if any(status(db, sid, r["id"]) != required for r in items):
        raise ValueError("有项目不处于所需状态，请复核审计记录")
    if action == "quarantine":
        for row in items:
            p = Path(row["path"])
            try:
                inv.guarded(p)
                stat = p.lstat()
                if inv.eligible(p, stat) and inv.identity(stat) == row["identity"]:
                    continue
            except (ValueError, OSError):
                pass
            raise ValueError(f"{row['id']} 已变更或无法复核；请重新扫描后生成计划")
    pid = secrets.token_hex(12)
    expires = int(time.time()) + 900
    db.execute("INSERT INTO plans VALUES(?,?,?,?,?)", (pid, sid, action, json.dumps(ids), expires))
    return {"plan": pid, "action": action, "scan": sid, "expires": expires,
            "confirmation": action + "-" + pid, "bytes": sum(r["size"] for r in items),
            "items": [{k: r[k] for k in ("id","path","size","reason")} for r in items]}


def event(db, pid, item, action, outcome, message, size=0):
    db.execute("INSERT INTO audit(stamp,plan,item,action,outcome,detail,bytes) VALUES(?,?,?,?,?,?,?)",
               (int(time.time()), pid, item, action, outcome, message, size))


def execute(db, state, pid, confirmation):
    plan = db.execute("SELECT * FROM plans WHERE id=?", (pid,)).fetchone()
    if not plan or not secrets.compare_digest(confirmation, plan["action"] + "-" + pid):
        raise ValueError("确认串与当前计划不匹配")
    if os.name != "nt":
        raise ValueError("文件变更仅支持 Windows")
    sid, action = plan["scan"], plan["action"]
    items = selected(db, sid, json.loads(plan["ids"]))
    vault = state / "vault"
    inv.guarded(state)
    vault.mkdir(exist_ok=True)
    inv.guarded(vault)
    results = []
    before = shutil.disk_usage(vault).free
    for r in items:
        item = r["id"]
        original = Path(r["path"])
        stored = slot(state, sid, item)
        if not inv.cleanup_rule(original):
            raise ValueError("原始路径超出允许的规则")
        source = original if action == "quarantine" else stored
        destination = {"quarantine": stored, "restore": original, "purge": None}[action]
        required = "original" if action == "quarantine" else "quarantined"
        final = {"quarantine": "quarantined", "restore": "restored", "purge": "purged"}[action]
        # Persist intent before touching the filesystem. A retry checks the recorded outcome.
        with transaction(db):
            prior = db.execute("""SELECT outcome,detail FROM audit WHERE plan=? AND item=?
                                  ORDER BY seq DESC LIMIT 1""", (pid,item)).fetchone()
            if prior and prior[0] != "pending":
                results.append({"id": item, "result": prior[0], "detail": prior[1], "replayed": True})
                continue
            if not prior:
                if time.time() > plan["expires"]:
                    raise ValueError("计划已过期，请重新预览")
                if status(db,sid,item) != required:
                    event(db,pid,item,action,"skipped","已被其他计划处理")
                    results.append({"id":item,"result":"skipped","detail":"已被其他计划处理"})
                    continue
                set_status(db,sid,item,"pending-" + pid)
                event(db,pid,item,action,"pending","已记录操作意图")
        with transaction(db):
            # Another executor of the same plan may have completed while waiting for this lock.
            if status(db,sid,item) != "pending-" + pid:
                prior = db.execute("SELECT outcome,detail FROM audit WHERE plan=? AND item=? ORDER BY seq DESC LIMIT 1",
                                   (pid,item)).fetchone()
                results.append({"id":item,"result":prior[0],"detail":prior[1],"replayed":True})
                continue
            try:
                if not source.exists() and destination and destination.exists() and inv.identity(destination.lstat()) == r["identity"]:
                    result, detail = "done", "根据已记录意图核实移动结果"
                elif not source.exists():
                    # Missing after interrupted purge cannot be attributed to this process.
                    result, detail = "unknown", "源已不存在，无法确认前次操作结果"
                else:
                    if time.time() > plan["expires"]:
                        raise ValueError("计划已过期")
                    if action == "quarantine" and not inv.eligible(original, original.lstat()):
                        raise ValueError("规则复核失败")
                    change(source, destination, r["identity"])
                    result, detail = "done", {"quarantine":"已移入同卷隔离区","restore":"已恢复原路径",
                                               "purge":"已永久清除隔离副本"}[action]
            except (OSError, ValueError) as exc:
                result, detail = "skipped", str(exc)
            set_status(db,sid,item,final if result == "done" else "unknown" if result == "unknown" else required)
            event(db,pid,item,action,result,detail,r["size"] if result == "done" else 0)
            results.append({"id":item,"result":result,"detail":detail})
    return {"action":action,"plan":pid,"results":results,
            "observed_volume_free_delta":shutil.disk_usage(vault).free-before}

