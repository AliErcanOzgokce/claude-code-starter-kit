# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what does this app do? who uses it? -->

A web frontend application built with React/Next.js, TypeScript, and Tailwind CSS.

## Architecture

```
src/
├── app/              # Next.js App Router pages and layouts
│   ├── (auth)/       # Auth-protected route group
│   ├── api/          # API route handlers
│   └── layout.tsx    # Root layout
├── components/
│   ├── ui/           # Reusable primitives (Button, Input, Modal)
│   └── features/     # Feature-specific composed components
├── hooks/            # Custom React hooks
├── lib/              # Non-React utilities and API clients
├── stores/           # State management (Zustand/Jotai/Redux)
├── types/            # Shared TypeScript types
└── styles/           # Global styles, Tailwind config
```

<!-- TODO: customize — adjust directory structure to match your project -->

## Build & Run

```bash
# Install dependencies
npm install

# Dev server (http://localhost:3000)
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Build for production
npm run build

# Preview production build
npm run start
```

## Code Style

### Components

```tsx
// GOOD: named export, props interface, single responsibility
interface UserCardProps {
  user: User;
  onSelect: (id: string) => void;
}

export function UserCard({ user, onSelect }: UserCardProps) {
  return (
    <div className="rounded-lg border p-4" onClick={() => onSelect(user.id)}>
      <h3 className="text-lg font-semibold">{user.name}</h3>
      <p className="text-sm text-muted-foreground">{user.email}</p>
    </div>
  );
}

// BAD: default export, inline types, mixed concerns
export default function({ data, setData, handleSubmit, isLoading, error, ...rest }) {
  // 200 lines of mixed fetching, state, and rendering
}
```

### Hooks

```tsx
// GOOD: custom hook encapsulates logic, returns clean interface
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// BAD: useEffect for derived state (use useMemo instead)
const [fullName, setFullName] = useState("");
useEffect(() => {
  setFullName(`${first} ${last}`);
}, [first, last]);
```

### Styling (Tailwind)

```tsx
// GOOD: compose with cn/clsx, use design tokens
<button className={cn(
  "rounded-md px-4 py-2 font-medium transition-colors",
  variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
  variant === "ghost" && "hover:bg-accent hover:text-accent-foreground",
  className
)}>

// BAD: arbitrary values, inline styles, !important
<button style={{ marginTop: 13 }} className="!bg-[#3498db] mt-[13px]">
```

### Data Fetching

```tsx
// GOOD: server components for static data, client for interactive
// app/users/page.tsx (server component)
export default async function UsersPage() {
  const users = await getUsers(); // runs on server
  return <UserList users={users} />;
}

// GOOD: React Query / SWR for client-side data
function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    staleTime: 5 * 60 * 1000,
  });
}

// BAD: useEffect + useState for data fetching
useEffect(() => {
  fetch("/api/users").then(r => r.json()).then(setUsers);
}, []);
```

### File Naming

- Components: `PascalCase.tsx` (e.g., `UserCard.tsx`)
- Hooks: `use-kebab-case.ts` (e.g., `use-debounce.ts`)
- Utilities: `kebab-case.ts` (e.g., `format-date.ts`)
- Types: `kebab-case.ts` (e.g., `user-types.ts`)
- Test files: alongside source, `*.test.tsx`

## Key Decisions

<!-- TODO: customize -->

- **App Router over Pages Router** — server components, streaming, layouts
- **Tailwind over CSS Modules** — utility-first, design system consistency
- **Server Components by default** — only add `"use client"` when interactivity is needed

## Testing

```tsx
// Component test with Testing Library
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("UserCard", () => {
  it("should call onSelect with user id when clicked", async () => {
    const user = createMockUser({ id: "123", name: "Alice" });
    const onSelect = vi.fn();

    render(<UserCard user={user} onSelect={onSelect} />);
    await userEvent.click(screen.getByText("Alice"));

    expect(onSelect).toHaveBeenCalledWith("123");
  });
});
```

- Test behavior, not implementation — query by role/text, not class/testid
- Use `userEvent` over `fireEvent` for realistic interactions
- Mock API calls at the network layer (MSW), not at the import level
- Snapshot tests: only for small, stable components (icons, badges)

## Never Do This

1. **Never use `useEffect` for derived state** — use `useMemo` or compute inline
2. **Never store server data in `useState`** — use React Query/SWR/server components
3. **Never use `index` as a key** in dynamic lists — use stable unique IDs
4. **Never put business logic in components** — extract to hooks or utility functions
5. **Never ignore accessibility** — use semantic HTML, ARIA labels, keyboard navigation

## Common Patterns

### Protected routes

```tsx
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get("session");
  if (!token && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}
```

### Form handling

```tsx
// Use react-hook-form + zod for validated forms
const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
});
```

### Error boundaries

```tsx
// app/error.tsx — catches rendering errors in route segment
"use client";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

## Performance Checklist

- [ ] Images use `next/image` with proper `width`/`height`
- [ ] Dynamic imports (`next/dynamic`) for heavy components below the fold
- [ ] Fonts loaded with `next/font`
- [ ] Metadata set in `layout.tsx` for SEO
- [ ] Bundle analyzed with `@next/bundle-analyzer`
