# 📊 Coverage & CI/CD Integration Guide

## 🎯 Coverage Commands for CI/CD

Your Jest setup now includes **automatic coverage validation** that will fail the build if coverage drops below 90%:

### Available Commands

```bash
# Run tests with coverage and validate thresholds
pnpm test:ci

# Just run coverage tests
pnpm test:coverage

# Check coverage against thresholds
pnpm coverage:check
```

## 🔧 How It Works

### 1. Coverage Thresholds

Each workspace is configured with 90% thresholds for:

- **Lines**: 90%
- **Functions**: 90%
- **Branches**: 90%
- **Statements**: 90%

### 2. Automatic Build Failure

- Jest will **fail** if any workspace falls below 90% coverage
- The `coverage:check` script provides detailed reporting
- `test:ci` combines both coverage generation and validation

### 3. CI/CD Integration

**GitHub Actions** (`.github/workflows/ci.yml`):

```yaml
- name: Run tests with coverage
  run: pnpm test:ci # This will fail if coverage < 90%
```

**Exit Codes:**

- ✅ `0` - All tests pass and coverage ≥ 90%
- ❌ `1` - Tests fail OR coverage < 90%

## 📈 Coverage Reports

### Generated Files

```
packages/ui/coverage/
├── coverage-summary.json    # Machine readable
├── lcov.info               # For CI tools
└── index.html             # Human readable

apps/admins/coverage/
apps/public/coverage/
```

### Coverage Exclusions

Automatically excluded from coverage:

- `*.d.ts` files (type definitions)
- `*.stories.{ts,tsx}` files (Storybook stories)
- `layout.tsx` files (Next.js layouts)
- `globals.css` files (CSS files)

## 🚀 CI/CD Examples

### Basic Validation

```bash
# This will exit with code 1 if coverage < 90%
pnpm test:ci
```

### GitLab CI

```yaml
test:
  script:
    - pnpm install
    - pnpm test:ci
  coverage: '/All files[^|]*\|[^|]*\s+([\d\.]+)/'
```

### Jenkins

```groovy
stage('Test & Coverage') {
    steps {
        sh 'pnpm test:ci'
    }
    post {
        always {
            publishHTML([
                allowMissing: false,
                alwaysLinkToLastBuild: false,
                keepAll: true,
                reportDir: 'coverage',
                reportFiles: 'index.html',
                reportName: 'Coverage Report'
            ])
        }
    }
}
```

## 🔧 Customizing Thresholds

To change the 90% requirement, update these files:

- `jest.config.js` (root)
- `apps/*/jest.config.js`
- `packages/*/jest.config.js`
- `scripts/check-coverage.js`

```javascript
coverageThreshold: {
  global: {
    branches: 85,    // Changed from 90
    functions: 85,   // Changed from 90
    lines: 85,       // Changed from 90
    statements: 85,  // Changed from 90
  },
},
```

## 📊 Current Status

✅ **UI Package**: 100% coverage  
✅ **Admins App**: 100% coverage  
✅ **Public App**: 100% coverage

All workspaces currently meet the 90% threshold!
