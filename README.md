# JINDC Frontend Monorepo

A modern monorepo setup with Next.js applications and shared packages, featuring Tailwind CSS v4, shadcn/ui components, and TypeScript.

## 📁 Project Structure

```
jindc-frontend/
├── apps/
│   ├── public/          # Public-facing Next.js app
│   └── admins/          # Admin dashboard Next.js app
├── packages/
│   ├── ui/              # Shared UI components (shadcn/ui)
│   ├── tailwind-config/ # Shared Tailwind CSS configuration
│   ├── typescript-config/ # Shared TypeScript configurations
│   └── eslint-config/   # Shared ESLint configurations
└── package.json         # Root workspace configuration
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **pnpm** 9.0+ (preferred package manager)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd jindc-frontend

# Install dependencies for all packages
pnpm install
```

### Running the Applications

#### Development Mode

```bash
# Run all apps in development mode
pnpm run dev

# Run specific app
cd apps/public && pnpm run dev    # Public app on http://localhost:3001
cd apps/admins && pnpm run dev    # Admin app on http://localhost:3000
```

#### Production Build

```bash
# Build all apps
pnpm run build

# Build specific app
cd apps/public && pnpm run build
cd apps/admins && pnpm run build

# Start production server
cd apps/public && pnpm run start
```

#### Other Commands

```bash
# Lint all packages
pnpm run lint

# Type checking
pnpm run check-types

# Format code
pnpm run format
```

## 🎨 Styling & Design System

### Tailwind CSS v4 Configuration

The project uses **Tailwind CSS v4** with centralized configuration in `packages/tailwind-config/base.css`.

#### Brand Colors Available

```css
/* Use these classes in your components */
bg-brand-50   /* Lightest blue */
bg-brand-100
bg-brand-200
bg-brand-300
bg-brand-400
bg-brand-500  /* Primary brand blue */
bg-brand-600
bg-brand-700
bg-brand-800
bg-brand-900  /* Darkest blue */
```

#### shadcn/ui Colors

```css
bg-primary      /* Primary button color */
bg-secondary    /* Secondary button color */
bg-destructive  /* Red destructive actions */
bg-muted        /* Muted backgrounds */
bg-accent       /* Accent color */
```

### Adding Custom Colors

Edit `packages/tailwind-config/base.css`:

```css
@theme inline {
  /* Add your custom colors */
  --color-custom-50: #f0f9ff;
  --color-custom-500: #3b82f6;
  --color-custom-900: #1e3a8a;
}
```

## 🧩 UI Components (shadcn/ui)

### Adding New Components

From any app directory:

```bash
cd apps/public  # or apps/admins
pnpm dlx shadcn@canary add button
pnpm dlx shadcn@canary add card
pnpm dlx shadcn@canary add input
```

Components are installed to `packages/ui/src/components/` and shared across all apps.

### Using Components

```tsx
import { Button } from '@jindc/ui/components/button';

export default function MyPage() {
  return (
    <div>
      <Button variant="destructive">Delete</Button>
      <Button variant="default">Save</Button>
    </div>
  );
}
```

## ⚙️ App-Specific Customization

### Adding App-Specific Styles

Each app can have its own CSS customizations:

**`apps/public/src/app/globals.css`:**

```css
@import 'tailwindcss';
@import '@jindc/tailwind-config/base.css';

/* Public app specific styles */
.public-header {
  background: linear-gradient(to right, #3b82f6, #1d4ed8);
}
```

**`apps/admins/src/app/globals.css`:**

```css
@import 'tailwindcss';
@import '@jindc/tailwind-config/base.css';

/* Admin app specific styles */
.admin-sidebar {
  background: var(--color-muted);
}
```

### App-Specific Components

Create app-specific components in each app's `src/components/` directory:

```
apps/public/src/components/
├── Header.tsx          # Public app header
├── Footer.tsx          # Public app footer
└── ProductCard.tsx     # Public-specific component

apps/admins/src/components/
├── AdminSidebar.tsx    # Admin sidebar
├── UserTable.tsx       # Admin-specific table
└── Dashboard.tsx       # Admin dashboard
```

### Environment Variables

Create `.env.local` files in each app:

**`apps/public/.env.local`:**

```env
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_APP_NAME="Public App"
```

**`apps/admins/.env.local`:**

```env
NEXT_PUBLIC_API_URL=https://admin-api.example.com
NEXT_PUBLIC_APP_NAME="Admin Dashboard"
```

### Configuration Files

Each app can customize its configuration:

**TypeScript (`apps/public/tsconfig.json`):**

```json
{
  "extends": "../../packages/typescript-config/nextjs.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@ui/*": ["../../packages/ui/src/*"]
    }
  }
}
```

**ESLint (`apps/public/eslint.config.mjs`):**

```javascript
import { nextjsConfig } from '../../packages/eslint-config/next.js';

export default [
  ...nextjsConfig,
  {
    // App-specific ESLint rules
    rules: {
      'no-console': 'warn', // Allow console in public app
    },
  },
];
```

**Next.js (`apps/public/next.config.ts`):**

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Public app specific configuration
  images: {
    domains: ['public-images.example.com'],
  },
  experimental: {
    turbopack: true,
  },
};

export default nextConfig;
```

## 🔧 Development Tools

### Available Scripts

| Command                | Description                        |
| ---------------------- | ---------------------------------- |
| `pnpm run dev`         | Start all apps in development mode |
| `pnpm run build`       | Build all apps for production      |
| `pnpm run lint`        | Run ESLint on all packages         |
| `pnpm run format`      | Format code with Prettier          |
| `pnpm run check-types` | Run TypeScript type checking       |

### Adding Dependencies

```bash
# Add to specific app
cd apps/public
pnpm add lodash
pnpm add -D @types/lodash

# Add to shared UI package
cd packages/ui
pnpm add lucide-react

# Add to workspace root (affects all packages)
pnpm add -w typescript
```

## 📖 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Turborepo Documentation](https://turbo.build/repo/docs)

---

**Happy coding! 🚀**
