---
name: security-audit
description: Audit the codebase for security vulnerabilities including OWASP Top 10, dependency issues, secrets exposure, and configuration weaknesses.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Security Audit

Systematically audit the codebase for security vulnerabilities.

## Checklist

### 1. Secrets Exposure
- [ ] No API keys, tokens, or passwords in source code
- [ ] `.env` files are in `.gitignore`
- [ ] No secrets in git history (`git log -p | grep -i "password\|secret\|api_key\|token"`)

### 2. Injection (OWASP A03)
- [ ] SQL queries use parameterized statements, not string concatenation
- [ ] User input is sanitized before rendering in HTML (XSS)
- [ ] Shell commands don't include unsanitized user input
- [ ] File paths don't include user input (path traversal)

### 3. Authentication & Session (OWASP A07)
- [ ] Passwords hashed with bcrypt/argon2 (not MD5/SHA)
- [ ] JWT tokens have expiration
- [ ] Session tokens are httpOnly and secure
- [ ] CSRF protection on state-changing endpoints

### 4. Authorization (OWASP A01)
- [ ] Every endpoint checks authorization, not just authentication
- [ ] No IDOR (Insecure Direct Object Reference) — users can't access others' data by changing an ID
- [ ] Admin endpoints have proper role checks

### 5. Dependencies (OWASP A06)
- [ ] Run `npm audit` / `pip audit` / `cargo audit`
- [ ] No known vulnerable dependencies
- [ ] Lock files are committed

### 6. Configuration
- [ ] CORS is not `*` in production
- [ ] HTTPS enforced
- [ ] Security headers set (CSP, X-Frame-Options, etc.)
- [ ] Error messages don't leak stack traces or internal paths

### 7. Data Protection
- [ ] PII is not logged
- [ ] Sensitive data encrypted at rest
- [ ] Database connections use TLS

## Output Format

```markdown
## Security Audit Report

### Critical (fix immediately)
- **[VULN-001]** [category] — [file:line]
  [Description and exploit scenario]
  **Fix**: [concrete remediation]

### High (fix before next release)
- **[VULN-002]** [category] — [file:line]
  [Description]
  **Fix**: [concrete remediation]

### Medium (fix soon)
...

### Low / Informational
...

### Summary
- Critical: N
- High: N
- Medium: N
- Low: N
- Clean categories: [list]
```

## Example Invocation

```
/security-audit
/security-audit src/auth/
```
