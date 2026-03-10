# Workflow: Test-Driven Development with Claude

Use Claude Code to practice TDD: write failing tests first, then implement.

## The Cycle

```
Red → Green → Refactor
```

### Step 1: Red (Write Failing Test)

```
claude "Write a failing test for: [describe the behavior you want].
Do NOT write the implementation. Only the test.
The test should fail when run."
```

Verify it fails:

```
claude "Run the tests. Confirm the new test fails with the expected error."
```

### Step 2: Green (Minimal Implementation)

```
claude "Now write the MINIMUM code to make the failing test pass.
Do not over-engineer. Do not add features the test doesn't require.
Run the tests after implementing."
```

### Step 3: Refactor

```
claude "The tests pass. Now refactor the implementation:
- Remove duplication
- Improve naming
- Simplify logic
Run tests after each refactoring step to ensure nothing breaks."
```

### Repeat

```
claude "Next behavior: [describe the next increment].
Write a failing test first."
```

## Example Session

```
User: Write a failing test for a function that validates email addresses.

Claude: [writes test expecting isValidEmail("user@example.com") to be true
         and isValidEmail("notanemail") to be false]
        Tests fail: isValidEmail is not defined.

User: Make it pass with minimal code.

Claude: [writes simple regex implementation]
        Tests pass.

User: Add a test for emails with plus signs like user+tag@example.com

Claude: [writes test]
        Test fails.

User: Make it pass.

Claude: [updates regex]
        All tests pass.

User: Refactor.

Claude: [extracts regex to named constant, adds JSDoc]
        All tests still pass.
```

## Tips

- **Small increments**: Each test should add one behavior. If the test is complex, break it into smaller tests.
- **Don't peek ahead**: Write the test before thinking about the implementation.
- **Trust the process**: The urge to add "obvious" features without tests is the urge to write bugs.
- **Use Claude's skill**: `claude /add-tests` for existing code that lacks tests.
