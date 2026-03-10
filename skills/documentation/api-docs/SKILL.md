---
name: api-docs
description: Generate API documentation from route definitions, function signatures, and code comments. Produces endpoint reference with request/response examples.
allowed-tools:
  - Read
  - Grep
  - Glob
---

# API Documentation

Generate comprehensive API documentation from the codebase.

## Process

1. **Find all route/endpoint definitions** — scan for route handlers, decorators, or annotations
2. **For each endpoint**, extract:
   - HTTP method and path
   - Request parameters (path, query, body) with types
   - Response shape and status codes
   - Authentication requirements
   - Validation rules
3. **Generate documentation** in the format below

## Output Format

For each endpoint:

```markdown
### `METHOD /path`

**Description**: What this endpoint does.

**Authentication**: Required / Public

**Request**:
| Parameter | In | Type | Required | Description |
|-----------|-----|------|----------|-------------|
| `id` | path | string (UUID) | Yes | User identifier |
| `page` | query | integer | No | Page number (default: 1) |

**Request Body**:
```json
{
  "email": "user@example.com",
  "name": "Alice"
}
```

**Response** (`200 OK`):
```json
{
  "data": {
    "id": "abc-123",
    "email": "user@example.com",
    "name": "Alice"
  }
}
```

**Error Responses**:
| Status | Code | When |
|--------|------|------|
| 400 | VALIDATION_ERROR | Invalid request body |
| 404 | NOT_FOUND | User does not exist |
```

## Rules

- **Base docs on actual code**, not assumptions
- **Include realistic examples** — real-looking data, not `"string"`
- **Document error responses** — developers need to handle errors too
- **Group by resource** (Users, Posts, etc.), not by HTTP method

## Example Invocation

```
/api-docs
/api-docs src/routes/
```
