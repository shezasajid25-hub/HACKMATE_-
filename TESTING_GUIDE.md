# HackMate Testing Guide

## 📋 Table of Contents

- [Overview](#overview)
- [Test Structure](#test-structure)
- [Running Tests](#running-tests)
- [Writing Tests](#writing-tests)
- [Test Coverage](#test-coverage)
- [CI/CD Integration](#cicd-integration)
- [Best Practices](#best-practices)

---

## Overview

HackMate uses a comprehensive testing strategy with multiple layers:

- **Unit Tests**: Test individual functions and utilities
- **Integration Tests**: Test API routes and business logic
- **Component Tests**: Test React components in isolation
- **E2E Tests**: Test complete user flows with Playwright

### Testing Stack

- **Jest**: Unit and integration testing framework
- **React Testing Library**: Component testing
- **Playwright**: End-to-end testing
- **TypeScript**: Type-safe tests

---

## Test Structure

```
Hackmate/
├── lib/__tests__/              # Unit tests for utilities
│   ├── api-error.test.ts
│   ├── auth-helpers.test.ts
│   ├── embeddings.test.ts
│   ├── geolocation.test.ts
│   ├── matching.test.ts
│   └── ...
├── lib/validations/__tests__/  # Validation schema tests
│   ├── auth.test.ts
│   ├── event.test.ts
│   ├── project.test.ts
│   ├── team.test.ts
│   └── user.test.ts
├── app/api/**/__tests__/       # API route integration tests
│   ├── session.test.ts
│   └── team-management.test.ts
├── components/**/__tests__/    # Component tests
│   └── team-card.test.tsx
└── e2e/                        # End-to-end tests
    ├── auth-flow.spec.ts
    ├── events.spec.ts
    ├── homepage.spec.ts
    ├── matches.spec.ts
    ├── projects.spec.ts
    └── teams.spec.ts
```

---

## Running Tests

### All Tests

```bash
npm test
```

### Unit Tests Only

```bash
npm test -- --testPathPattern="__tests__"
```

### Watch Mode

```bash
npm test -- --watch
```

### Coverage Report

```bash
npm test -- --coverage
```

### E2E Tests

```bash
# Install Playwright browsers first (one-time)
npx playwright install

# Run E2E tests
npm run test:e2e

# Run E2E tests in UI mode
npm run test:e2e -- --ui

# Run specific E2E test file
npm run test:e2e -- auth-flow.spec.ts
```

### Specific Test File

```bash
npm test -- matching.test.ts
```

### Update Snapshots

```bash
npm test -- -u
```

---

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect } from "@jest/globals";
import { calculateCompatibility } from "@/lib/matching";

describe("calculateCompatibility", () => {
  it("should calculate skill compatibility correctly", () => {
    const user1 = {
      skills: ["JavaScript", "React", "Node.js"],
      interests: ["Web Development"],
    };

    const user2 = {
      skills: ["JavaScript", "TypeScript", "React"],
      interests: ["Web Development", "AI"],
    };

    const result = calculateCompatibility(user1, user2);

    expect(result.score).toBeGreaterThan(0.5);
    expect(result.commonSkills).toContain("JavaScript");
    expect(result.commonSkills).toContain("React");
  });

  it("should handle empty skills gracefully", () => {
    const user1 = { skills: [], interests: [] };
    const user2 = { skills: ["JavaScript"], interests: ["Coding"] };

    const result = calculateCompatibility(user1, user2);

    expect(result.score).toBe(0);
    expect(result.commonSkills).toHaveLength(0);
  });
});
```

### Component Test Example

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { TeamCard } from '@/components/teams/team-card';

describe('TeamCard', () => {
  const mockTeam = {
    id: '1',
    name: 'Test Team',
    description: 'A test team',
    memberCount: 5
  };

  it('should render team information', () => {
    render(<TeamCard team={mockTeam} />);

    expect(screen.getByText('Test Team')).toBeInTheDocument();
    expect(screen.getByText('A test team')).toBeInTheDocument();
    expect(screen.getByText(/5.*members/i)).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<TeamCard team={mockTeam} onClick={handleClick} />);

    fireEvent.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalledWith(mockTeam.id);
  });
});
```

### E2E Test Example

```typescript
import { test, expect } from "@playwright/test";

test.describe("User Authentication", () => {
  test("should allow user to sign up", async ({ page }) => {
    await page.goto("/signup");

    // Fill in form
    await page.getByLabel(/email/i).fill("test@example.com");
    await page.getByLabel(/password/i).fill("SecurePass123!");

    // Submit form
    await page.getByRole("button", { name: /sign up/i }).click();

    // Verify redirect or success message
    await expect(page).toHaveURL(/\/dashboard|\/profile/);
  });
});
```

---

## Test Coverage

### Current Coverage Status

```
Overall Coverage: 11.19%
- Statements: 11.19% (332/3351)
- Branches: 7.13% (120/1611)
- Functions: 12.07% (63/563)
- Lines: 10.68% (305/3258)
```

### High Coverage Modules (>80%)

- `lib/validations/auth.ts`: 100%
- `lib/api-error.ts`: 100%
- `lib/utils.ts`: 100%
- `lib/geolocation.ts`: 97.87%
- `lib/validations/event.ts`: 91.66%
- `lib/validations/user.ts`: 90%
- `lib/animations.ts`: 87.03%

### Coverage Goals

- **Target**: 80% overall coverage
- **Critical modules**: 90%+ coverage
- **API routes**: 70%+ coverage
- **Components**: 60%+ coverage

### Viewing Coverage Report

```bash
# Generate coverage report
npm test -- --coverage

# Open HTML report
open coverage/lcov-report/index.html
```

---

## CI/CD Integration

### GitHub Actions Workflow

Tests run automatically on:

- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

### Workflow Jobs

1. **Unit Tests**: Run Jest tests with coverage
2. **E2E Tests**: Run Playwright tests
3. **Type Check**: Verify TypeScript types
4. **Security Audit**: Check for vulnerabilities

### Local Pre-commit Hook

```bash
# Install husky
npm install --save-dev husky

# Set up pre-commit hook
npx husky install
npx husky add .husky/pre-commit "npm test"
```

---

## Best Practices

### 1. Test Naming

Use descriptive test names that explain what is being tested:

```typescript
// ✅ Good
it("should return 404 when user is not found", () => {});

// ❌ Bad
it("test user", () => {});
```

### 2. Arrange-Act-Assert Pattern

```typescript
it("should calculate total correctly", () => {
  // Arrange
  const items = [10, 20, 30];

  // Act
  const total = calculateTotal(items);

  // Assert
  expect(total).toBe(60);
});
```

### 3. Test One Thing at a Time

```typescript
// ✅ Good - separate tests
it("should validate email format", () => {});
it("should validate password strength", () => {});

// ❌ Bad - testing multiple things
it("should validate form", () => {
  // tests email, password, name, etc.
});
```

### 4. Use Test Data Builders

```typescript
// Create reusable test data
const createMockUser = (overrides = {}) => ({
  id: "1",
  email: "test@example.com",
  name: "Test User",
  ...overrides,
});

it("should handle user with no skills", () => {
  const user = createMockUser({ skills: [] });
  // test logic
});
```

### 5. Mock External Dependencies

```typescript
// Mock Prisma
jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

// Mock Redis
jest.mock("@/lib/redis", () => ({
  redis: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));
```

### 6. Test Error Cases

```typescript
it("should handle network errors gracefully", async () => {
  // Mock network failure
  mockFetch.mockRejectedValueOnce(new Error("Network error"));

  const result = await fetchData();

  expect(result.error).toBe("Failed to fetch data");
});
```

### 7. Use Async/Await for Async Tests

```typescript
// ✅ Good
it("should fetch user data", async () => {
  const user = await fetchUser("123");
  expect(user.id).toBe("123");
});

// ❌ Bad
it("should fetch user data", (done) => {
  fetchUser("123").then((user) => {
    expect(user.id).toBe("123");
    done();
  });
});
```

### 8. Clean Up After Tests

```typescript
afterEach(() => {
  jest.clearAllMocks();
  cleanup(); // React Testing Library
});

afterAll(async () => {
  await prisma.$disconnect();
  await redis.quit();
});
```

---

## Debugging Tests

### Debug Single Test

```bash
# Run with Node debugger
node --inspect-brk node_modules/.bin/jest --runInBand matching.test.ts
```

### Debug in VS Code

Add to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--no-cache"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

### Playwright Debug Mode

```bash
# Run with UI
npm run test:e2e -- --ui

# Run with headed browser
npm run test:e2e -- --headed

# Debug specific test
npm run test:e2e -- --debug auth-flow.spec.ts
```

---

## Common Issues & Solutions

### Issue: Tests Timeout

```typescript
// Increase timeout for slow tests
it("should handle slow operation", async () => {
  // test logic
}, 10000); // 10 second timeout
```

### Issue: Flaky E2E Tests

```typescript
// Use proper waits
await page.waitForLoadState("networkidle");
await page.waitForSelector('[data-testid="content"]');

// Avoid arbitrary timeouts
// ❌ await page.waitForTimeout(1000);
// ✅ await page.waitForSelector('.loaded');
```

### Issue: Mock Not Working

```typescript
// Clear mocks between tests
beforeEach(() => {
  jest.clearAllMocks();
});

// Reset modules if needed
beforeEach(() => {
  jest.resetModules();
});
```

---

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Testing Best Practices](https://testingjavascript.com/)

---

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure tests pass locally
3. Maintain or improve coverage
4. Update this guide if needed

---

**Last Updated**: 2026-05-11  
**Maintained by**: HackMate Development Team

<!-- Made with Bob -->
