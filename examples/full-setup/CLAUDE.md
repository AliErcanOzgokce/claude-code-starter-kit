# Acme Web App

## Overview

A Next.js e-commerce platform with a PostgreSQL backend, Stripe payments, and Redis caching. Serves 50K daily active users.

## Architecture

```
apps/
├── web/              # Next.js 14 App Router frontend
│   ├── src/app/      # Pages and API routes
│   ├── src/components/
│   └── src/lib/      # API client, auth, utilities
├── api/              # Express.js backend
│   ├── src/routes/   # REST endpoints
│   ├── src/services/ # Business logic
│   └── src/models/   # Prisma models
packages/
├── shared/           # Zod schemas, types, constants
└── ui/               # Shared component library
```

## Build & Run

```bash
# Install (uses pnpm workspaces)
pnpm install

# Start all services
pnpm dev

# Start specific service
pnpm --filter web dev
pnpm --filter api dev

# Run all tests
pnpm test

# Run e2e tests (requires running services)
pnpm test:e2e

# Build for production
pnpm build

# Database migrations
pnpm --filter api prisma migrate dev

# Type check everything
pnpm typecheck

# Lint everything
pnpm lint
```

## Code Style

### TypeScript

- Strict mode enabled, no `any`
- Named exports only — no default exports
- Zod schemas for all API boundaries (shared in `packages/shared`)
- Use `satisfies` for type checking object literals

```typescript
// GOOD
export function calculateTotal(items: CartItem[]): Money {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// BAD
export default function calc(items: any[]) {
  let total = 0;
  for (const i of items) total += i.price * i.qty;
  return total;
}
```

### React Components

- Functional components with named exports
- Props interface defined above the component
- Use `cn()` utility for conditional Tailwind classes
- Server components by default; `"use client"` only when needed

### API Endpoints

- RESTful: `/api/v1/products`, `/api/v1/orders/:id`
- Validate with Zod schemas from `@acme/shared`
- Return `{ data: T }` for success, `{ error: string, message: string }` for errors
- Always include pagination: `{ data: T[], meta: { total, page, limit } }`

## Key Decisions

- **pnpm workspaces** — faster installs, strict dependency resolution
- **Prisma** — type-safe database access, easy migrations
- **Zod** — runtime validation + TypeScript types from one source
- **React Query** — server state management with caching and background refresh
- **Stripe** — payment processing (webhook handlers in `api/src/routes/webhooks/`)

## Testing

- Unit: Vitest for services and utilities
- Component: Testing Library + MSW for API mocking
- E2E: Playwright for critical user flows (checkout, auth)
- API: Supertest with test database (reset between tests)

## Never Do This

1. Never import from `apps/api` in `apps/web` — use `@acme/shared` package
2. Never store prices as floating point — use integers (cents)
3. Never trust client-side cart totals — always recalculate on server
4. Never skip Stripe webhook signature verification
5. Never query the database from React components — use API routes

## Environment Variables

| Variable | Where | Required |
|----------|-------|----------|
| `DATABASE_URL` | api | Yes |
| `STRIPE_SECRET_KEY` | api | Yes |
| `STRIPE_WEBHOOK_SECRET` | api | Yes |
| `REDIS_URL` | api | No (falls back to memory) |
| `NEXT_PUBLIC_API_URL` | web | Yes |
| `NEXT_PUBLIC_STRIPE_KEY` | web | Yes |
