# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what API does this serve? who are the consumers? -->

A backend API service built with [Node.js/Express | Python/FastAPI | Go | Rust/Axum].

## Architecture

```
src/
├── routes/           # Route definitions and request handlers
├── controllers/      # Request orchestration (thin layer)
├── services/         # Business logic (testable, framework-agnostic)
├── models/           # Data models, ORM entities, schemas
├── middleware/        # Auth, logging, rate limiting, error handling
├── repositories/     # Database access layer (queries, transactions)
├── lib/              # Shared utilities, external API clients
├── types/            # TypeScript types / Pydantic models / Go structs
├── config/           # Configuration loading and validation
└── migrations/       # Database migration files
```

<!-- TODO: customize — adjust structure to match your framework -->

## Build & Run

```bash
# Install dependencies
# TODO: customize
npm install

# Start development server with hot reload
# TODO: customize
npm run dev

# Run tests
# TODO: customize
npm test

# Run specific test file
# TODO: customize
npm test -- --grep "UserService"

# Run database migrations
# TODO: customize
npm run migrate

# Seed development data
# TODO: customize
npm run seed

# Build for production
# TODO: customize
npm run build

# Start production server
# TODO: customize
npm start

# Lint and type check
npm run lint
npx tsc --noEmit
```

## Code Style

### Request Handler Pattern

```typescript
// GOOD: thin handler → service → repository. Each layer has one job.
router.post("/users", async (req, res, next) => {
  try {
    const input = CreateUserSchema.parse(req.body);
    const user = await userService.create(input);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

// BAD: business logic, validation, DB queries all in the handler
router.post("/users", async (req, res) => {
  if (!req.body.email) return res.status(400).json({ error: "need email" });
  const user = await db.query("INSERT INTO users ...");
  await sendEmail(user.email, "Welcome!");
  res.json(user);
});
```

### Service Layer

```typescript
// GOOD: service contains business logic, receives dependencies
class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly emailService: EmailService
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) throw new ConflictError("Email already registered");

    const user = await this.userRepo.create({
      ...input,
      passwordHash: await hash(input.password),
    });
    await this.emailService.sendWelcome(user.email);
    return user;
  }
}

// BAD: static methods, direct DB access, no dependency injection
class UserService {
  static async create(data) {
    return await db.query("INSERT INTO ...", data);
  }
}
```

### Error Handling

```typescript
// GOOD: domain-specific error classes, centralized error middleware
class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string
  ) {
    super(message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} with id '${id}' not found`, 404, "NOT_FOUND");
  }
}

// Error middleware (Express)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.code, message: err.message });
  }
  logger.error("Unhandled error", { err, path: req.path });
  res.status(500).json({ error: "INTERNAL_ERROR", message: "Something went wrong" });
});

// BAD: string errors, status codes scattered everywhere
throw "user not found";
res.status(500).send("error");
```

### Input Validation

```typescript
// GOOD: validate at the boundary, trust internally
import { z } from "zod";

const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  role: z.enum(["admin", "user"]).default("user"),
});

type CreateUserInput = z.infer<typeof CreateUserSchema>;

// BAD: manual validation scattered throughout
if (!email || !email.includes("@")) { ... }
if (typeof name !== "string" || name.length > 100) { ... }
```

### Database Queries

```typescript
// GOOD: parameterized queries, repository pattern
async findById(id: string): Promise<User | null> {
  const row = await db.query("SELECT * FROM users WHERE id = $1", [id]);
  return row ? mapToUser(row) : null;
}

// BAD: string interpolation (SQL injection!)
const user = await db.query(`SELECT * FROM users WHERE id = '${id}'`);
```

## API Design

<!-- TODO: customize — your specific endpoints -->

### Conventions

- RESTful resource naming: `/users`, `/users/:id`, `/users/:id/posts`
- Use HTTP methods correctly: GET (read), POST (create), PUT (replace), PATCH (update), DELETE (remove)
- Response envelope: `{ data: T }` for single, `{ data: T[], meta: { total, page, limit } }` for lists
- Error envelope: `{ error: string, message: string, details?: object }`
- Pagination: `?page=1&limit=20` (default limit 20, max 100)
- Versioning via URL prefix: `/api/v1/...`

### Status Codes

| Code | When |
|------|------|
| 200 | Successful read or update |
| 201 | Successful creation |
| 204 | Successful deletion (no body) |
| 400 | Validation error (client fault) |
| 401 | Missing or invalid authentication |
| 403 | Authenticated but not authorized |
| 404 | Resource not found |
| 409 | Conflict (duplicate resource) |
| 422 | Valid JSON but semantically wrong |
| 429 | Rate limit exceeded |
| 500 | Server error (log and alert) |

## Key Decisions

<!-- TODO: customize -->

- **Framework**: [Express/Fastify/FastAPI/Gin] — [rationale]
- **Database**: [PostgreSQL/MySQL/MongoDB] — [rationale]
- **ORM**: [Prisma/Drizzle/SQLAlchemy/GORM] — [rationale]
- **Auth**: [JWT/Session/OAuth2] — [rationale]

## Testing

```typescript
// Integration test with supertest
describe("POST /api/v1/users", () => {
  it("should create a user and return 201", async () => {
    const res = await request(app)
      .post("/api/v1/users")
      .send({ email: "alice@example.com", name: "Alice", password: "securepass123" })
      .expect(201);

    expect(res.body.data).toMatchObject({
      email: "alice@example.com",
      name: "Alice",
    });
    expect(res.body.data).not.toHaveProperty("passwordHash");
  });

  it("should return 409 when email already exists", async () => {
    await createUser({ email: "alice@example.com" });

    const res = await request(app)
      .post("/api/v1/users")
      .send({ email: "alice@example.com", name: "Alice", password: "securepass123" })
      .expect(409);

    expect(res.body.error).toBe("CONFLICT");
  });
});
```

- Unit test services with mocked repositories
- Integration test routes with a real test database
- Seed test data with factories, not fixtures
- Clean up test data between tests (transaction rollback or truncation)

## Never Do This

1. **Never trust client input** — validate and sanitize everything at the boundary
2. **Never log sensitive data** — mask passwords, tokens, PII in logs
3. **Never return stack traces to clients** — log internally, return generic message
4. **Never use string concatenation for SQL** — always use parameterized queries
5. **Never store passwords in plaintext** — use bcrypt/argon2 with proper salt rounds

## Common Patterns

### Health check endpoint

```typescript
router.get("/health", async (req, res) => {
  const dbHealthy = await checkDbConnection();
  const status = dbHealthy ? 200 : 503;
  res.status(status).json({
    status: dbHealthy ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    version: process.env.APP_VERSION || "unknown",
  });
});
```

### Graceful shutdown

```typescript
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, shutting down gracefully");
  server.close();
  await db.disconnect();
  process.exit(0);
});
```

### Rate limiting

```typescript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit per window per IP
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);
```

## Environment Variables

<!-- TODO: customize -->

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3000` | Server listen port |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_SECRET` | Yes | — | Secret for JWT signing |
| `LOG_LEVEL` | No | `info` | Logging verbosity |
| `NODE_ENV` | No | `development` | Runtime environment |
