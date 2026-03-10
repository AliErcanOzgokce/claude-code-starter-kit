# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what does this app do? who uses it? -->

A fullstack application with a web frontend and backend API in a monorepo structure.

## Architecture

```
/
├── apps/
│   ├── web/              # Frontend (Next.js / React + Vite)
│   │   ├── src/
│   │   │   ├── app/      # Pages and routing
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── lib/      # API client, utilities
│   │   │   └── stores/   # Client state
│   │   └── package.json
│   └── api/              # Backend (Express / Fastify / Hono)
│       ├── src/
│       │   ├── routes/
│       │   ├── services/
│       │   ├── models/
│       │   └── middleware/
│       └── package.json
├── packages/
│   ├── shared/           # Shared types, schemas, constants
│   │   ├── src/
│   │   │   ├── types/    # Shared TypeScript types
│   │   │   ├── schemas/  # Zod schemas (shared validation)
│   │   │   └── constants/
│   │   └── package.json
│   └── ui/               # Shared UI component library (optional)
│       └── package.json
├── package.json          # Root workspace config
└── turbo.json            # Turborepo pipeline config (if using Turbo)
```

<!-- TODO: customize — adjust to your monorepo tool (npm workspaces, pnpm, Turborepo, Nx) -->

## Build & Run

```bash
# Install all workspace dependencies
npm install

# Start all services in development
npm run dev

# Start only frontend
npm run dev --workspace=apps/web

# Start only backend
npm run dev --workspace=apps/api

# Run all tests
npm test

# Run tests for a specific workspace
npm test --workspace=apps/api

# Build all packages
npm run build

# Type check everything
npm run typecheck

# Lint everything
npm run lint

# Database migrations (from api workspace)
npm run migrate --workspace=apps/api

# Generate API client from OpenAPI spec (if applicable)
# TODO: customize
npm run generate:api-client
```

## Code Style

### Shared code rules

- Types shared between frontend and backend live in `packages/shared`
- API request/response schemas defined once in `packages/shared/src/schemas/`
- Frontend and backend both import and validate with the same Zod schemas
- Never duplicate type definitions across workspaces

```typescript
// packages/shared/src/schemas/user.ts
import { z } from "zod";

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
});
export type CreateUserInput = z.infer<typeof CreateUserSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  createdAt: z.string().datetime(),
});
export type User = z.infer<typeof UserSchema>;
```

### Frontend conventions

- Server components by default (Next.js App Router)
- `"use client"` only for interactive components
- API calls via typed client generated from shared schemas
- State management: server state in React Query, UI state in Zustand/Jotai

### Backend conventions

- Thin handlers → service → repository layers
- All validation at the route boundary using shared schemas
- Dependency injection for testability
- Structured JSON logging

### Cross-workspace imports

```typescript
// GOOD: import shared types from the shared package
import { CreateUserInput, User } from "@myapp/shared";

// BAD: relative path imports across workspace boundaries
import { User } from "../../apps/api/src/types";
```

## API Contract

<!-- TODO: customize — define your API endpoints -->

The API contract is defined by shared Zod schemas in `packages/shared`. Both frontend and backend use the same schemas for validation, ensuring type safety across the stack.

```typescript
// apps/api — validates incoming request
const input = CreateUserSchema.parse(req.body);

// apps/web — validates before sending (and gets TypeScript types)
const input: CreateUserInput = CreateUserSchema.parse(formData);
await api.post("/users", input);
```

## Key Decisions

<!-- TODO: customize -->

- **Monorepo tool**: [npm workspaces / pnpm / Turborepo / Nx] — [rationale]
- **Shared validation**: Zod schemas in `packages/shared` — single source of truth for types
- **API communication**: [REST / tRPC / GraphQL] — [rationale]
- **Database**: [PostgreSQL / MySQL / MongoDB] — [rationale]

## Testing Strategy

| Layer | Tool | Scope |
|-------|------|-------|
| Unit (services) | Vitest/Jest | Business logic, isolated with mocks |
| Component (UI) | Testing Library | Render + interact, mock API |
| Integration (API) | Supertest | Real routes, test database |
| E2E | Playwright | Full stack, browser automation |

```bash
# Run unit + integration
npm test

# Run E2E (requires both apps running)
# TODO: customize
npm run test:e2e
```

## Never Do This

1. **Never import directly across workspace boundaries** — use the package name (`@myapp/shared`)
2. **Never duplicate schemas/types** between frontend and backend — share via `packages/shared`
3. **Never hardcode API URLs** — use environment variables (`NEXT_PUBLIC_API_URL`)
4. **Never skip database migrations** — always migrate, never modify the database directly
5. **Never deploy frontend and backend with mismatched schema versions** — build and deploy together

## Common Patterns

### Typed API client (frontend)

```typescript
// apps/web/src/lib/api-client.ts
import { User, CreateUserInput } from "@myapp/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = {
  users: {
    list: (): Promise<User[]> =>
      fetch(`${API_URL}/users`).then(r => r.json()).then(d => d.data),
    create: (input: CreateUserInput): Promise<User> =>
      fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }).then(r => r.json()).then(d => d.data),
  },
};
```

### Database seeding

```bash
# apps/api/src/seed.ts — idempotent seed script
npm run seed --workspace=apps/api
```

### Environment per workspace

```
apps/web/.env.local        # Frontend env (NEXT_PUBLIC_* vars)
apps/api/.env              # Backend env (DATABASE_URL, secrets)
```

## Environment Variables

<!-- TODO: customize -->

### Frontend (`apps/web`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |

### Backend (`apps/api`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `4000` | API server port |
| `DATABASE_URL` | Yes | — | Database connection string |
| `JWT_SECRET` | Yes | — | Auth token signing key |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed CORS origin |
