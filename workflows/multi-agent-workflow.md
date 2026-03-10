# Workflow: Multi-Agent Development

Use Claude Code's subagent capabilities to parallelize work across specialized agents.

## Concept

Claude Code can spawn multiple subagents that work in parallel, each with their own context and tools. This is powerful for tasks that have independent components.

## When to Use Multi-Agent

- **Large features** with independent parts (frontend + backend + tests)
- **Batch operations** across many files (migration, refactoring)
- **Research + implementation** (explore options while building)

## Pattern 1: Parallel Implementation

When a feature has independent frontend and backend parts:

```
claude "Build the user profile feature:

1. Spawn an agent to build the API endpoint:
   - POST /api/users/:id/profile
   - Validation with Zod schema
   - Database migration for profile fields

2. Spawn another agent to build the UI:
   - ProfileForm component
   - Form validation matching API schema
   - Loading and error states

3. After both complete, wire them together and add integration tests."
```

## Pattern 2: Batch Refactoring

Use the built-in `/batch` skill:

```
/batch "Convert all class components in src/components/ to functional components with hooks"
```

This automatically:
- Identifies all matching files
- Creates isolated worktrees for each
- Applies the change in parallel
- Reports results

## Pattern 3: Research + Build

```
claude "I need to add real-time notifications:

1. First, research the options:
   - Spawn an agent to evaluate WebSocket libraries (ws, socket.io, ably)
   - Spawn another to analyze our current architecture for integration points

2. Once research is done, recommend an approach.

3. Then implement the chosen approach with tests."
```

## Pattern 4: Review + Fix Cycle

```
claude "For each file in src/api/routes/:
1. Spawn a review agent to find security issues
2. Spawn a fix agent to address each issue found
3. Run the test suite to verify fixes don't break anything"
```

## Tips

- **Each agent has its own context** — it can't see what other agents found unless you share it
- **Agents work in worktrees** — changes are isolated until merged
- **Keep tasks independent** — agents can't coordinate in real-time
- **Review agent output** — always review what parallel agents produced before merging
- **Use `/batch` for repetitive changes** — it's purpose-built for this
