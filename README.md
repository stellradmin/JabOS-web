# JabOS Frontend

Next.js application for the JabOS combat sports management platform.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local with your credentials
# Then start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
frontend/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Dashboard pages
│   └── (marketing)/       # Marketing pages
│
├── components/            # React components
│   ├── auth/             # Auth forms
│   ├── dashboard/        # Dashboard components
│   ├── layout/           # Layout components
│   └── ui/               # Shadcn/ui components
│
├── server/               # Server Actions
│   ├── actions/         # Server action implementations
│   └── db/              # Database query functions
│
├── lib/                  # Utilities & clients
│   ├── auth/            # Authentication utilities
│   ├── email/           # Email client & templates
│   ├── stripe/          # Stripe integration
│   ├── supabase/        # Supabase clients
│   ├── utils/           # General utilities
│   └── validations/     # Zod schemas
│
├── types/               # TypeScript type definitions
├── public/              # Static assets
└── middleware.ts        # Next.js middleware
```

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript checker
```

### Development Server

The app runs on [http://localhost:3000](http://localhost:3000) with:
- Hot reload enabled
- React Query DevTools (bottom-right)
- Detailed error messages

### Environment Variables

Required variables (see `.env.local.example`):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Email
RESEND_API_KEY=
RESEND_FROM_EMAIL=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Security
CSRF_SECRET=
JWT_SECRET=

# Optional: Error tracking
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=
```

## 🎨 UI Components

### Shadcn/ui

The project uses [shadcn/ui](https://ui.shadcn.com/) for UI components.

**Add new components:**
```bash
npx shadcn-ui@latest add [component-name]
```

**Available components:**
- button, card, input, label, textarea
- alert, badge, separator, table
- select, avatar, progress, metric-card
- empty-state, page-header

### Styling

- **Framework**: TailwindCSS
- **Config**: `tailwind.config.ts`
- **Global styles**: `app/globals.css`

### Theming

Colors are defined in `tailwind.config.ts`:
```typescript
colors: {
  accent: "var(--accent)",      // #f59e0b (orange)
  background: "var(--background)",
  foreground: "var(--foreground)",
  // ... etc
}
```

## 🔐 Authentication

### Auth Flow

1. User signs up → `server/actions/auth-actions.ts:signup()`
2. Organization auto-created
3. Email confirmation sent
4. User redirected to dashboard

### Protected Routes

Middleware checks authentication for:
- `/[gym_slug]/*` - Dashboard routes
- Redirects to `/login` if not authenticated

### Session Management

```typescript
import { requireAuth, requireRole } from "@/lib/auth/session";

// In Server Actions
export async function myAction() {
  const session = await requireAuth(); // Requires any auth
  // or
  const session = await requireRole(["owner", "coach"]); // Requires specific role
}
```

## 📡 Data Fetching

### React Query

Uses TanStack Query for data fetching:

```typescript
import { useQuery } from "@tanstack/react-query";

function MyComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await getMembers();
      return res.data;
    },
  });
}
```

### Server Actions

Type-safe mutations using Next.js Server Actions:

```typescript
import { createMember } from "@/server/actions/member-actions";

async function handleSubmit(data: FormData) {
  const result = await createMember(data);
  if (result.error) {
    // Handle error
  } else {
    // Success
  }
}
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## 🚀 Building for Production

```bash
# Create production build
npm run build

# Test production build locally
npm run start
```

### Build Optimization

The production build includes:
- Static page pre-rendering
- Image optimization
- Code splitting
- Bundle size optimization
- Compression

### Build Output

Check `.next/` directory after build:
- `server/` - Server-side code
- `static/` - Static assets
- Build analytics in terminal

## 📊 Performance

### Core Web Vitals

Monitor these metrics:
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

### Performance Tools

```bash
# Analyze bundle size
npm run build -- --profile

# Use built-in Analytics (Vercel)
# Or Lighthouse (Chrome DevTools)
```

## 🐛 Debugging

### Development Tools

- **React Query DevTools**: Bottom-right corner (dev only)
- **Next.js Debug Mode**: `DEBUG=* npm run dev`
- **Source Maps**: Enabled in development

### Common Issues

**Issue: "Module not found"**
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

**Issue: "Environment variable not defined"**
```bash
# Verify .env.local exists
# Check variable names match exactly
# Restart dev server after changes
```

**Issue: "Hydration error"**
```bash
# Caused by server/client mismatch
# Check for browser-only code in components
# Use useEffect for client-only operations
```

## 📝 Code Style

### ESLint

```bash
npm run lint          # Check for issues
npm run lint:fix      # Auto-fix issues
```

### TypeScript

```bash
npm run type-check    # Verify types
```

### Formatting

The project uses ESLint for formatting. Configure in `eslint.config.mjs`.

## 📚 Learning Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [Shadcn/ui](https://ui.shadcn.com/)
- [TailwindCSS](https://tailwindcss.com/docs)

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Run tests and linting
4. Submit pull request

---

For deployment instructions, see [../DEPLOYMENT.md](../DEPLOYMENT.md).
