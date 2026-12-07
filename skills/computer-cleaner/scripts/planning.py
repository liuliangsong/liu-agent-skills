"""Read-only, per-volume suggestions built from an existing scan."""
import math
from pathlib import Path

from inventory import cleanup_rule

GIB = 1024**3


def gib_bytes(value):
    if not math.isfinite(value) or not 0 < value <= 1024**2:
        raise ValueError("空间目标需要大于 0，且至多 1 PiB")
    return math.ceil(value * GIB)


def choose_volume(data, value=None):
    volumes = data["volumes"]
    if value is None and len(volumes) == 1:
        return next(iter(volumes))
    if value:
        key = value.rstrip("/\\").casefold()
        for volume in volumes:
            if volume.rstrip("/\\").casefold() == key:
                return volume
    raise ValueError("请用 --volume 指定本次扫描包含的卷：" + "、".join(volumes))


def catalog(data, vault_volume, changed=()):
    index = {key: {"routine": [], "diagnostics": [], "vault_on_volume":
                   key.casefold() == vault_volume.casefold()} for key in data["volumes"]}
    for row in sorted(data["rows"], key=lambda r: (-r["size"], r["id"])):
        if not row["eligible"] or row["id"] in changed or row["size"] <= 0:
            continue
        volume = row.get("volume") or Path(row["path"]).anchor
        target = index.get(volume)
        if not target or not target["vault_on_volume"]:
            continue
        level = row.get("level")
        if not level:
            rule = cleanup_rule(Path(row["path"]))
            if not rule:
                continue
            level = rule[3]
        target[level].append(row["id"])
    return index


def recommend(data, index, volume, goal_bytes, *, target_free=False, include_diagnostics=False):
    options = index[volume]
    free = data["volumes"][volume]["free"]
    needed = max(0, goal_bytes - free) if target_free else goal_bytes
    rows = {row["id"]: row for row in data["rows"]}
    available_ids = options["routine"] + (options["diagnostics"] if include_diagnostics else [])
    available = sum(rows[item]["size"] for item in available_ids)
    chosen, total = [], 0
    for item in available_ids:
        if total >= needed:
            break
        row = rows[item]
        chosen.append(item)
        total += row["size"]
    return {
        "scan": data["id"], "volume": volume,
        "mode": "target-free" if target_free else "reclaim",
        "scanned_free_bytes": free, "goal_bytes": goal_bytes, "needed_bytes": needed,
        "recommended_ids": chosen, "recommended_logical_bytes": total,
        "candidate_logical_bytes": available, "gap_bytes": max(0, needed - total),
        "isolating_free_bytes": 0, "partial_inventory": data.get("partial", bool(data["skips"])),
        "vault_on_volume": options["vault_on_volume"],
        "diagnostics_optional_bytes": sum(rows[item]["size"] for item in options["diagnostics"]),
        "review_only": [item for item in data.get("insights", []) if item["volume"] == volume],
        "examples": [{key: rows[item][key] for key in ("id", "path", "size", "reason")}
                     for item in chosen[:15]],
    }
