"""Local entry point. Python 3.10+; no pip dependencies."""
import argparse
import base64
import json
from pathlib import Path
import sqlite3
import sys
import time

import engines
import inventory as inv
import ledger
import planning

ASSETS = Path(__file__).resolve().parent.parent / "assets"


def write_new(path, text):
    with Path(path).open("x", encoding="utf-8") as f:
        f.write(text)


def report(data, output):
    payload = base64.b64encode(json.dumps(data, ensure_ascii=False).encode()).decode()
    html = (ASSETS / "dashboard.html").read_text(encoding="utf-8")
    for marker, file in [("/*__CSS__*/", "dashboard.css"), ("/*__APP__*/", "dashboard.js"),
                         ("/*__VUE__*/", "vue.global.prod.js")]:
        html = html.replace(marker, (ASSETS / file).read_text(encoding="utf-8"))
    write_new(output, html.replace("__REPORT_PAYLOAD__", payload))


def report_data(db, data, state, goal=None, analysis=""):
    return dict(data, history=ledger.history(db,data), audit=ledger.trail(db,data["id"]),
                candidate_index=planning.catalog(
                    data, state.anchor, ledger.unavailable_for_quarantine(db,data["id"])),
                analysis=analysis, goal_gib=goal or data.get("goal_gib",8))


def demo():
    # Deliberately synthetic data, never inserted into the operational ledger.
    gib = 1024**3
    now = int(time.time())
    cats = [("temp", 3.72, 148),("dev", 9.41, 12480),("browser", 2.34, 1265),
            ("personal", 6.86, 729),("other", 2.47, 461),("diagnostic", 1.4, 1)]
    rows = []
    examples = [("temp","Temp/render-session.tmp",2.10),("temp","Temp/export-buffer.tmp",1.62),
                ("dev","workspace/atlas/node_modules",5.84),("dev","npm-cache/_cacache",3.57),
                ("personal","xwechat_files/FileStorage",6.86),("browser","Chrome/Default/Cache",2.34),
                ("other","Downloads/archives",2.47),("diagnostic","CrashDumps/sample.exe.1234.dmp",1.4)]
    vol = "C:\\"
    for n, (key, path, size) in enumerate(examples, 1):
        rows.append(dict(id="D"+str(n),path="C:/Demo/"+path,size=round(size*gib),category=key,
                         risk="low" if key=="temp" else "review",eligible=key in {"temp","diagnostic"},
                         volume=vol, level={"temp":"routine","diagnostic":"diagnostics"}.get(key),
                         reason=inv.REASONS[key]))
    data = {"schema":2,"id":"DEMO","demo":True,"platform":"win32","roots":["C:/Demo"],"stamp":now,
            "files":sum(c for _,_,c in cats),"skips":{},"eligible_bytes":round(5.12*gib),
            "volumes":{vol:{"total":512*gib,"free":round(93.6*gib)}},
            "categories":[dict(key=k,name=inv.LABELS[k],size=round(s*gib),count=c) for k,s,c in cats],
            "rows":rows,"duplicates":[{"engine":"sha256","paths":["C:/Demo/Exports/map-1.png","C:/Demo/Exports/map-2.png"],"size":3409100}],
            "engines":[],"history":[{"stamp":now-(6-i)*86400,"free":round(x*gib),"bytes":round(3.72*gib)}
                       for i,x in enumerate([108,107,110,103,98,100,93.6])],"audit":[],
            "analysis":"示例中开发依赖占用最多。优先复核可隔离的临时文件，微信附件和项目依赖保留。示例数字仅用于体验界面。"}
    data["insights"] = [{"volume":vol, "label":inv.INSIGHTS[key][0], "advice":inv.INSIGHTS[key][1],
                         "bytes":round(size*gib), "count":count}
                        for key,size,count in (("wechat",6.86,729),("dependencies",5.84,9300))]
    return dict(data, candidate_index=planning.catalog(data,vol))


def main(argv=None):
    p = argparse.ArgumentParser(description="Orbit · 本机空间诊断与受控清理")
    p.add_argument("--state", type=inv.absolute, help="本地状态目录，默认用户 LocalAppData/OrbitCleaner")
    sub = p.add_subparsers(dest="cmd", required=True)
    scan = sub.add_parser("scan")
    scan.add_argument("--root", action="append", default=[])
    scan.add_argument("--protect", action="append", type=inv.absolute, default=[],
                      help="保留指定文件或目录，仍统计占用；可重复指定")
    scan.add_argument("--limit", type=int, default=200000)
    scan.add_argument("--duplicates", action="store_true", help="在范围内读取内容并做有预算的 SHA-256 检查")
    scan.add_argument("--engine", action="append", choices=["dua","czkawka","images","npkill","bleachbit"], default=[])
    scan.add_argument("--html")
    scan.add_argument("--goal-gib", type=float, default=8)
    scan.add_argument("--json-out")
    for command in ("show","report","plan","audit","recommend"):
        sp = sub.add_parser(command)
        sp.add_argument("--scan", required=True)
        if command == "report":
            sp.add_argument("--out",required=True)
            sp.add_argument("--goal-gib",type=float)
            sp.add_argument("--analysis-file",help="UTF-8 纯文本，最多 8000 字符")
        if command == "show":
            sp.add_argument("--eligible", action="store_true")
        if command == "recommend":
            sp.add_argument("--volume", help="目标卷，如 C:；扫描仅含一个卷时可省略")
            targets = sp.add_mutually_exclusive_group(required=True)
            targets.add_argument("--reclaim-gib", type=float, help="希望额外释放多少 GiB")
            targets.add_argument("--target-free-gib", type=float, help="希望该卷有多少 GiB 可用")
            sp.add_argument("--include-diagnostics", action="store_true",
                            help="将旧调试日志和应用崩溃转储纳入建议")
        if command == "plan":
            sp.add_argument("--action", choices=["quarantine","restore","purge"],required=True)
            sp.add_argument("--ids",nargs="+",required=True)
    ap = sub.add_parser("apply")
    ap.add_argument("--plan",required=True)
    ap.add_argument("--confirm",required=True)
    dp = sub.add_parser("demo")
    dp.add_argument("--out",required=True)
    a = p.parse_args(argv)
    goal = getattr(a,"goal_gib",None)
    if goal is not None:
        planning.gib_bytes(goal)
    if a.cmd == "demo":
        report(demo(),a.out)
        return {"report":str(Path(a.out).absolute()),"demo":True}
    state = a.state or inv.local_data() / "OrbitCleaner"
    if a.cmd == "scan" and not 1 <= a.limit <= 2000000:
        raise ValueError("--limit 应为 1 到 2000000")
    db = ledger.connect(state)
    try:
        if a.cmd == "scan":
            data = inv.scan(a.root or inv.default_roots(),state,limit=a.limit,duplicates=a.duplicates,
                            protected=a.protect)
            data["goal_gib"] = a.goal_gib
            for eng in dict.fromkeys(a.engine):
                roots = data["roots"][:1] if eng=="bleachbit" else data["roots"]
                for root in roots:
                    data["engines"].append(engines.inspect_engine(eng,Path(root),state))
            ledger.save(db,data)
            if a.json_out:
                write_new(a.json_out,json.dumps(data,ensure_ascii=False,indent=2))
            if a.html:
                report(report_data(db,data,state),a.html)
            return dict(ledger.summary(data),engines=[{"engine":x["engine"],"status":x["status"]} for x in data["engines"]])
        if a.cmd == "apply":
            return ledger.execute(db,state,a.plan,a.confirm)
        data = ledger.load(db,a.scan)
        if a.cmd == "show":
            return [r for r in data["rows"] if r["eligible"]] if a.eligible else data
        if a.cmd == "audit":
            return ledger.trail(db,a.scan)
        if a.cmd == "plan":
            return ledger.make_plan(db,a.scan,a.action,a.ids)
        if a.cmd == "recommend":
            volume = planning.choose_volume(data,a.volume)
            target_free = a.target_free_gib is not None
            goal_bytes = planning.gib_bytes(a.target_free_gib if target_free else a.reclaim_gib)
            index = planning.catalog(data,state.anchor,ledger.unavailable_for_quarantine(db,a.scan))
            return planning.recommend(data,index,volume,goal_bytes,target_free=target_free,
                                      include_diagnostics=a.include_diagnostics)
        note = Path(a.analysis_file).read_text(encoding="utf-8-sig")[:8000] if a.analysis_file else ""
        report(report_data(db,data,state,goal,analysis=note),a.out)
        return {"report":str(Path(a.out).absolute()),"scan":a.scan}
    finally:
        db.close()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    try:
        print(json.dumps(main(),ensure_ascii=False,indent=2))
    except (OSError,ValueError,sqlite3.Error) as exc:
        print(json.dumps({"error":str(exc)},ensure_ascii=False),file=sys.stderr)
        sys.exit(2)

