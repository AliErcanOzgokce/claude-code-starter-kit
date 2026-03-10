---
name: branch-cleanup
description: List and clean up merged or stale git branches. Shows which branches are safe to delete and which have unmerged work.
allowed-tools:
  - Bash
---

# Branch Cleanup

Identify and clean up git branches that have been merged or are stale.

## Process

1. Fetch latest from remote: `git fetch --prune`
2. List all local branches with their merge status and last commit date
3. Categorize each branch:
   - **Merged**: branch has been merged into main/master (safe to delete)
   - **Stale**: no commits in 30+ days and not merged (review before deleting)
   - **Active**: recent commits and not merged (keep)
4. Present the categorized list
5. Ask which branches to delete (default: all merged branches)

## Output Format

```
## Branch Cleanup Report

### Merged (safe to delete)
  feature/auth-flow          merged 5 days ago
  fix/header-alignment       merged 12 days ago

### Stale (no commits in 30+ days)
  experiment/new-parser      last commit 45 days ago
  wip/dark-mode              last commit 60 days ago

### Active (keep)
  feature/payment-v2         last commit 2 days ago
  fix/memory-leak            last commit today

Delete all merged branches? [Y/n]
Also delete stale branches? [y/N]
```

## Rules

- **Never delete main, master, or develop** — always skip protected branches
- **Never force delete** — use `git branch -d` (safe delete), not `-D`
- Show what will happen before doing it
- Count and summarize at the end: "Deleted 5 branches, 3 remaining"

## Example Invocation

```
/branch-cleanup
```
