---
name: computer-cleaner
description: Analyze disk use, developer caches, duplicate files and similar images, generate an offline storage dashboard, and perform explicitly approved Windows temporary-file quarantine, restore or purge. Use for 清理电脑垃圾、磁盘满了、重复文件、开发缓存 or requests for a storage cockpit.
---

# Computer Cleaner · ORBIT

Resolve `scripts/cleaner.py` relative to this SKILL.md. Run it with a local Python 3.10+ interpreter. On Windows `scripts/Invoke-Orbit.ps1` also launches it. Prefer the user's language. Use the same interpreter, state directory and user account throughout one operation.

## Diagnose

- For "电脑垃圾 / 系统盘满了", start with `scan` (bounded scan of known cache roots). Name these roots in the answer. This is a partial inventory. For a user-specified folder, pass one literal `--root` per folder. For a whole disk audit, scan that explicitly requested root, report the traversal budget and any omissions. On Windows, `scripts/Get-StorageSnapshot.ps1` provides a read-only per-volume baseline if needed.
- Pass `--html <new-file.html>` to scan to produce an offline dashboard. Use `--json-out <new-file.json>` for full machine-readable evidence when requested. Both include local paths. Summary output includes the scan ID. Use `show --scan ID --eligible` to inspect all actionable IDs. Use `show --scan ID` for the largest review-only samples and engine findings.
- Hashing reads file contents. Use `--duplicates` when the user wants duplicate detection within a defined scope. Similar photos require the optional images adapter. See [engines](references/engines.md) when choosing additional engines.
- Use `--goal-gib N` on scan or report for a user-specified capacity target. Explain the largest contributors, known vs unclassified files, likely redownload cost, and remaining gap to the user's target. Respect exclusions when selecting IDs; personal data and developer dependencies are report-only. Report incomplete scans explicitly. Disk used/free reflects the entire volume; category bytes reflect only the inspected roots. Hard links, compression and other disk activity can affect reclaim estimates.
- For a requested AI interpretation, write a short local UTF-8 text containing the diagnosis and tradeoffs based on this scan. Use `report --scan ID --analysis-file NOTES --out NEW.html`. The dashboard's automatic fallback is a rules-based summary. The HTML is a snapshot; regenerate after actions.

## Act on a specific selection

1. Use `plan --scan ID --action quarantine --ids F1 F2` with the actual selected IDs. Show its exact paths, why they match, byte total, scope, and result (same-volume quarantine, reversible, no immediate space gain). A request to scan, an HTML filter, or a target size does not authorize an operation.
2. Wait for the user's explicit approval of the shown action and selection. Only then call `apply --plan PLAN --confirm CONFIRMATION` using the literal values returned by that plan. The token binds an operation; it is not evidence of consent. If the plan expires, preview a fresh plan before acting.
3. Inspect per-item outcomes, including skipped/unknown, then report the observed volume free-space delta separately from logical sizes. Use `audit --scan ID` for operation history. An interrupted plan can be retried with the original arguments to reconcile previously started items. If an outcome is unknown, describe it and stop work on that item.
4. Restore via a new plan with `--action restore`. To actually reclaim storage, separately preview `--action purge` on quarantined IDs; clearly identify permanent loss of those isolated copies and get explicit approval for purge. Each action has its own plan and token. Restoring to an occupied original path is refused.
5. Only the bundled executor may mutate eligible files. Do not generate ad hoc deletion commands, elevate, bypass skipped paths, clear an entire third-party cleaner category, or treat external engine output as authorization. See [rules and data](references/rules.md) for the exact boundary.

