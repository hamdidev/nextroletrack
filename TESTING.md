# Testing

This project uses **Vitest** for unit/integration tests and **Playwright** for E2E tests.

## Unit & Integration Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- `tests/api/` - API route tests
- `tests/components/` - React component tests
- `tests/services/` - Service layer tests
- `tests/types.test.ts` - Type enum tests

## E2E Tests

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run all E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed
```

### E2E Test Structure

- `e2e/homepage.spec.ts` - Homepage tests
- `e2e/auth.spec.ts` - Authentication tests
- `e2e/signup.spec.ts` - Sign up tests
- `e2e/dashboard.spec.ts` - Dashboard tests
- `e2e/jobs.spec.ts` - Job management tests

## CI/CD

Tests run automatically on push and pull requests via GitHub Actions:

- **Lint** - ESLint checks
- **Type Check** - TypeScript compilation
- **Unit Tests** - Vitest tests
- **Build** - Next.js production build
- **E2E Tests** - Playwright tests

## Writing Tests

### Component Test Example

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent prop="value" />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });
});
```

### API Route Test Example

```tsx
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));

describe('API Route', () => {
  it('should return 401 without auth', async () => {
    const { GET } = await import('@/app/api/example/route');
    const response = await GET(new Request('http://localhost/api/example'));
    expect(response.status).toBe(401);
  });
});
```

### E2E Test Example

```ts
import { test, expect } from '@playwright/test';

test('should do something', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/My App/);
});
```

## Coverage

Coverage reports are generated in `coverage/` directory. Open `coverage/index.html` in a browser to view the interactive report.
