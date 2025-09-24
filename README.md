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

## 🧪 Testing & Coverage

### Testing Framework

This project uses **Jest** with **Testing Library** for comprehensive testing across the monorepo.

#### Test Structure

```
apps/admins/src/app/__tests__/     # Admin app tests
apps/public/src/app/__tests__/     # Public app tests
packages/ui/src/components/__tests__/ # UI component tests
packages/ui/src/lib/__tests__/     # Utility function tests
```

#### Running Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode (development)
pnpm test:watch

# Run tests with coverage reports
pnpm test:coverage

# CI/CD command (tests + coverage validation)
pnpm test:ci
```

#### Individual Workspace Testing

```bash
# Test specific workspace
cd apps/admins && pnpm test
cd packages/ui && pnpm test:watch
```

### Coverage Requirements

**🎯 All code must maintain ≥90% coverage across:**

- **Lines**: 90%
- **Functions**: 90%
- **Branches**: 90%
- **Statements**: 90%

#### Coverage Validation

The build will **automatically fail** if any workspace drops below 90% coverage:

```bash
# This command will exit with code 1 if coverage < 90%
pnpm test:ci

# Check exit code
echo $?  # 0 = success, 1 = failed coverage
```

#### Coverage Reports

Generated in each workspace:

```
packages/ui/coverage/
├── index.html              # Visual coverage report
├── lcov.info              # For CI tools (Codecov, etc.)
└── coverage-summary.json  # Machine-readable summary

apps/admins/coverage/       # Same structure
apps/public/coverage/       # Same structure
```

#### Coverage Exclusions

The following files are automatically excluded from coverage requirements:

- `*.d.ts` - TypeScript definition files
- `*.stories.{ts,tsx}` - Storybook stories
- `layout.tsx` - Next.js layout files
- `globals.css` - CSS files

### Writing Tests

#### Component Testing Example

```tsx
// packages/ui/src/components/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';

describe('Button', () => {
  it('calls onClick when clicked', async () => {
    const handleClick = jest.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click me</Button>);

    await user.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

#### Page Testing Example

```tsx
// apps/public/src/app/__tests__/page.test.tsx
import { render, screen } from '@testing-library/react';
import Home from '../page';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, priority, ...props }: any) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

describe('Home Page', () => {
  it('renders main content', () => {
    render(<Home />);
    expect(screen.getByAltText('Next.js logo')).toBeInTheDocument();
  });
});
```

### CI/CD Integration

#### GitHub Actions Example

```yaml
name: CI/CD
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test:ci # Fails if coverage < 90%
```

#### Exit Codes for CI/CD

- `pnpm test:ci` returns:
  - **Exit 0**: All tests pass ✅ AND coverage ≥ 90% ✅
  - **Exit 1**: Tests fail ❌ OR coverage < 90% ❌

#### Coverage Enforcement

```bash
# Example CI script
pnpm test:ci
if [ $? -eq 0 ]; then
  echo "✅ Tests and coverage passed!"
  pnpm build
else
  echo "❌ Tests failed or coverage too low!"
  exit 1
fi
```

## 🔧 Development Tools

### Available Scripts

| Command                   | Description                                    |
| ------------------------- | ---------------------------------------------- |
| `pnpm run dev`            | Start all apps in development mode             |
| `pnpm run build`          | Build all apps for production                  |
| `pnpm run lint`           | Run ESLint on all packages                     |
| `pnpm run format`         | Format code with Prettier                      |
| `pnpm run check-types`    | Run TypeScript type checking                   |
| `pnpm run test`           | Run all tests across workspaces                |
| `pnpm run test:watch`     | Run tests in watch mode                        |
| `pnpm run test:coverage`  | Run tests with coverage reports                |
| `pnpm run coverage:check` | Validate coverage against thresholds           |
| `pnpm run test:ci`        | **CI/CD command: Tests + Coverage validation** |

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
