---
name: computer-cleaner
description: Diagnose disk usage, recommend candidates for a specific free-space target, generate an offline report, and quarantine, restore or purge explicitly approved Windows files. Use for 清理电脑垃圾、C 盘满了、腾出空间、重复文件、开发缓存 or storage cleanup.
---

# Computer Cleaner · ORBIT

Resolve `scripts/cleaner.py` relative to this SKILL.md. Run it with a local Python 3.10+ interpreter. On Windows `scripts/Invoke-Orbit.ps1` also launches it. Prefer the user's language. Use the same interpreter, state directory and user account throughout one operation.

## Diagnose

- For "电脑垃圾 / 系统盘满了", start with `scan` (bounded scan of known cache roots). Name these roots in the answer. This is a partial inventory. For a user-specified folder, pass one literal `--root` per folder. For a whole disk audit, scan that explicitly requested root, report the traversal budget and any omissions. On Windows, `scripts/Get-StorageSnapshot.ps1` provides a read-only per-volume baseline if needed. Pass `--protect PATH` for each file or directory to keep in the scan. Protected paths still contribute to usage and cannot be selected from that snapshot.
- Pass `--html <new-file.html>` to scan to produce an offline dashboard. Use `--json-out <new-file.json>` for full machine-readable evidence when requested. Both include local paths. Summary output includes the scan ID. Use `show --scan ID --eligible` to inspect all actionable IDs. Use `show --scan ID` for the largest review-only samples and engine findings.
- Hashing reads file contents. Use `--duplicates` when the user wants duplicate detection within a defined scope. Similar photos require the optional images adapter. See [engines](references/engines.md) when choosing additional engines.
- Use `recommend --scan ID --volume C: --reclaim-gib 8` for 8 GiB of additional space. Use `--target-free-gib 8` instead when the user wants at least 8 GiB free total. Use `--goal-gib N` to initialize the report's additional-space field. Relay the recommendation's logical bytes, remaining gap and read-only hotspots. Only include diagnostic logs and crash dumps after the user agrees to consider losing troubleshooting data, via `--include-diagnostics`. A suggestion is not a plan or authorization.
- Do not count duplicate groups, third-party preview bytes, or another volume toward this target. If the default inventory falls short, explain scope and use the read-only hotspots to suggest where to inspect next. If an approved candidate has changed, scan again and present the updated plan. See [rule and estimate details](references/rules.md).
- For a requested AI interpretation, write a short local UTF-8 text containing the diagnosis and tradeoffs based on this scan. Use `report --scan ID --analysis-file NOTES --out NEW.html`. The dashboard's automatic fallback is a rules-based summary. The HTML is a snapshot; regenerate after actions.

## Act on a specific selection

1. Use `plan --scan ID --action quarantine --ids F1 F2` with the actual selected IDs. Show its exact paths, why they match, byte total, scope, and result (same-volume quarantine, reversible, no immediate space gain). A request to scan, an HTML filter, or a target size does not authorize an operation.
2. Wait for the user's explicit approval of the shown action and selection. Only then call `apply --plan PLAN --confirm CONFIRMATION` using the literal values returned by that plan. The token binds an operation; it is not evidence of consent. If the plan expires, preview a fresh plan before acting.
3. Inspect per-item outcomes, including skipped/unknown, then report the observed volume free-space delta separately from logical sizes. Use `audit --scan ID` for operation history. An interrupted plan can be retried with the original arguments to reconcile previously started items. If an outcome is unknown, describe it and stop work on that item.
4. Restore via a new plan with `--action restore`. To actually reclaim storage, separately preview `--action purge` on quarantined IDs; clearly identify permanent loss of those isolated copies and get explicit approval for purge. Each action has its own plan and token. Restoring to an occupied original path is refused.
5. Only the bundled executor may mutate eligible files. Do not generate ad hoc deletion commands, elevate, bypass skipped paths, clear an entire third-party cleaner category, or treat external engine output as authorization. See [rules and data](references/rules.md) for the exact boundary.

