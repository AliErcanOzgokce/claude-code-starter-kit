---
name: performance-review
description: Review code for performance issues including N+1 queries, unnecessary re-renders, memory leaks, algorithmic inefficiency, and bundle size problems.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Performance Review

Analyze the codebase for performance issues and optimization opportunities.

## Checklist

### Database & Queries
- [ ] No N+1 queries (fetching related data in a loop)
- [ ] Queries use appropriate indexes
- [ ] Large result sets are paginated
- [ ] Connection pooling configured
- [ ] No `SELECT *` — fetch only needed columns

### Frontend Rendering
- [ ] No unnecessary re-renders (missing `useMemo`, `useCallback`, `React.memo`)
- [ ] Large lists use virtualization (react-window, react-virtualized)
- [ ] Images are optimized and lazy-loaded
- [ ] Heavy components use dynamic imports (code splitting)
- [ ] Bundle size is reasonable (check with analyzer)

### Memory & Resources
- [ ] No memory leaks (event listeners, intervals, subscriptions cleaned up)
- [ ] Large data structures released when no longer needed
- [ ] Streams used for large file processing (not loading entire file into memory)

### Algorithms
- [ ] No O(n²) where O(n) is possible (nested loops on large datasets)
- [ ] Appropriate data structures (Map/Set instead of Array for lookups)
- [ ] Expensive computations are cached/memoized

### Network
- [ ] API responses are appropriately cached
- [ ] Batch requests where possible (not one request per item)
- [ ] Compression enabled (gzip/brotli)
- [ ] No waterfall requests (parallelize independent fetches)

## Output Format

```markdown
## Performance Review

### Issues Found

#### [P1] [category] — [file:line]
**Impact**: [estimated impact — high/medium/low]
**Current**: [what the code does now]
**Recommended**: [what it should do]
**Expected improvement**: [rough estimate]

### Optimization Opportunities
[Lower priority improvements]

### Summary
- P1 (high impact): N issues
- P2 (medium impact): N issues
- P3 (low impact): N issues
```

## Example Invocation

```
/performance-review
/performance-review src/api/routes/
/performance-review --focus database
```
