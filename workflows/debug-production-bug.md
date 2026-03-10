# Workflow: Debug a Production Bug

Systematic approach to diagnosing and fixing production issues with Claude Code.

## Step 1: Gather Information

```
claude "I'm debugging a production issue:
[Paste error message, stack trace, or user report]

Gather context:
1. Find the relevant code from the stack trace
2. Check recent deployments: git log --oneline --since='1 week ago'
3. Look for recent changes to the affected files: git log --oneline -10 -- <affected files>
4. Check if there are related issues: gh issue list --search '<keywords>'"
```

## Step 2: Reproduce

```
claude "Help me reproduce this bug locally:
- What data/state is needed?
- What steps trigger it?
- Write a failing test that demonstrates the bug"
```

Having a failing test means:
- You know you've found the right bug
- You'll know when it's fixed
- It won't regress again

## Step 3: Root Cause Analysis

```
claude /root-cause "[paste error or symptoms]"
```

Or manually:

```
claude "Diagnose the root cause:
1. Start from the error and trace backwards
2. Form 2-3 hypotheses for what could cause this
3. For each hypothesis, identify evidence that would confirm or eliminate it
4. Check the evidence
5. Report the root cause (not just the symptom)"
```

## Step 4: Fix

```
claude "Fix the root cause:
- The root cause is: [from step 3]
- The failing test is: [from step 2]
- Fix the bug and make the test pass
- Check that all other tests still pass
- Don't refactor anything else — this is a targeted fix"
```

## Step 5: Verify

```
claude "Verify the fix is complete:
1. Run the full test suite
2. Check for similar patterns elsewhere: grep for the same bug pattern in other files
3. Does this fix need a database migration?
4. Are there any caching implications?
5. Does the fix need to be deployed with any other changes?"
```

## Step 6: Ship

```
claude "Prepare the fix for deployment:
1. Create a focused commit: /smart-commit
2. Write a PR description explaining:
   - What was the bug
   - What caused it
   - How it was fixed
   - How to verify the fix
3. Create the PR: /pr-description"
```

## Post-Incident

```
claude "Write a brief post-incident note:
- What happened (timeline)
- Root cause
- Fix applied
- How to prevent similar issues (monitoring, tests, process)"
```

## Tips

- **Don't guess** — form hypotheses and test them with evidence
- **Check recent changes first** — most production bugs come from recent deploys
- **Write the test BEFORE the fix** — ensures you're fixing the right thing
- **Keep the fix minimal** — resist the urge to refactor while fixing
- **Look for siblings** — if you found one instance of a bug, search for the same pattern elsewhere
