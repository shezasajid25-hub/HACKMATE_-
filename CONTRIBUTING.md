# 🤝 Contributing to HackMate

Thank you for your interest in contributing to HackMate! This document provides guidelines and instructions for contributing.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Setup](#development-setup)
4. [How to Contribute](#how-to-contribute)
5. [Coding Standards](#coding-standards)
6. [Testing Guidelines](#testing-guidelines)
7. [Pull Request Process](#pull-request-process)
8. [Issue Guidelines](#issue-guidelines)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors.

### Our Standards

**Positive behavior includes:**

- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable behavior includes:**

- Harassment, trolling, or discriminatory comments
- Publishing others' private information
- Other conduct which could reasonably be considered inappropriate

---

## Getting Started

### Prerequisites

Before contributing, ensure you have:

- Node.js 18+ installed
- Git installed
- A GitHub account
- Basic knowledge of TypeScript, React, and Next.js

### First-Time Contributors

New to open source? Here's how to get started:

1. **Find an Issue**
   - Look for issues labeled `good first issue`
   - Read the issue description carefully
   - Ask questions if anything is unclear

2. **Claim the Issue**
   - Comment on the issue saying you'd like to work on it
   - Wait for maintainer approval before starting

3. **Fork and Clone**
   - Fork the repository
   - Clone your fork locally
   - Set up the development environment

---

## Development Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub, then:
git clone https://github.com/YOUR_USERNAME/hackmate.git
cd hackmate
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Fill in your environment variables
# See SETUP_GUIDE.md for detailed instructions
```

### 4. Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database (optional)
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the app running.

---

## How to Contribute

### Types of Contributions

We welcome various types of contributions:

#### 🐛 Bug Fixes

- Fix existing bugs
- Improve error handling
- Enhance edge case handling

#### ✨ New Features

- Implement new functionality
- Add new components
- Enhance existing features

#### 📚 Documentation

- Improve README
- Add code comments
- Write tutorials
- Update API docs

#### 🎨 Design

- Improve UI/UX
- Add animations
- Enhance accessibility
- Create design assets

#### 🧪 Testing

- Write unit tests
- Add integration tests
- Improve test coverage
- Fix failing tests

#### ⚡ Performance

- Optimize code
- Reduce bundle size
- Improve load times
- Enhance caching

---

## Coding Standards

### TypeScript

```typescript
// ✅ Good: Use explicit types
function calculateScore(skills: UserSkill[]): number {
  return skills.reduce((sum, skill) => sum + skill.proficiency, 0);
}

// ❌ Bad: Avoid 'any' type
function calculateScore(skills: any): any {
  return skills.reduce((sum: any, skill: any) => sum + skill.proficiency, 0);
}
```

### React Components

```typescript
// ✅ Good: Functional components with TypeScript
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button onClick={onClick} className={`btn-${variant}`}>
      {label}
    </button>
  );
}

// ❌ Bad: Missing types
export function Button({ label, onClick, variant }) {
  return <button onClick={onClick}>{label}</button>;
}
```

### File Naming

- **Components**: PascalCase - `UserProfile.tsx`
- **Utilities**: camelCase - `formatDate.ts`
- **API Routes**: kebab-case - `user-profile.ts`
- **Test Files**: `*.test.ts` or `*.spec.ts`

### Code Organization

```
src/
├── app/              # Next.js app directory
│   ├── api/         # API routes
│   ├── (auth)/      # Auth pages
│   └── dashboard/   # Dashboard pages
├── components/       # React components
│   ├── ui/          # Reusable UI components
│   └── features/    # Feature-specific components
├── lib/             # Utility functions
│   ├── api/         # API clients
│   ├── hooks/       # Custom hooks
│   └── utils/       # Helper functions
└── types/           # TypeScript types
```

### Naming Conventions

```typescript
// Variables and functions: camelCase
const userName = "John";
function getUserProfile() {}

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3;
const API_BASE_URL = "https://api.example.com";

// Classes and Types: PascalCase
class UserService {}
type UserProfile = {};
interface UserData {}

// Private methods: prefix with underscore
class Service {
  private _internalMethod() {}
}
```

### Comments

```typescript
// ✅ Good: Explain WHY, not WHAT
// Use exponential backoff to avoid overwhelming the API
const delay = Math.pow(2, retryCount) * 1000;

// ❌ Bad: Obvious comments
// Set delay to 2 to the power of retryCount times 1000
const delay = Math.pow(2, retryCount) * 1000;

/**
 * Calculate compatibility score between two users
 *
 * @param user1 - First user's profile
 * @param user2 - Second user's profile
 * @returns Compatibility score (0-100)
 */
function calculateCompatibility(user1: User, user2: User): number {
  // Implementation
}
```

---

## Testing Guidelines

### Writing Tests

```typescript
// Unit test example
describe("calculateCompatibility", () => {
  it("should return 100 for identical users", () => {
    const user = createMockUser();
    expect(calculateCompatibility(user, user)).toBe(100);
  });

  it("should return 0 for completely different users", () => {
    const user1 = createMockUser({ skills: ["JavaScript"] });
    const user2 = createMockUser({ skills: ["Python"] });
    expect(calculateCompatibility(user1, user2)).toBe(0);
  });
});
```

### Test Coverage

Aim for:

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: Critical paths
- **E2E Tests**: Main user flows

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

---

## Pull Request Process

### Before Submitting

1. **Update Your Branch**

   ```bash
   git checkout main
   git pull upstream main
   git checkout your-branch
   git rebase main
   ```

2. **Run Tests**

   ```bash
   npm test
   npm run test:e2e
   ```

3. **Lint Your Code**

   ```bash
   npm run lint
   npm run format
   ```

4. **Build Successfully**
   ```bash
   npm run build
   ```

### PR Title Format

Use conventional commits format:

```
type(scope): description

Examples:
feat(matching): add skill-based filtering
fix(auth): resolve login redirect issue
docs(api): update authentication endpoints
style(ui): improve button hover states
refactor(db): optimize user queries
test(matching): add compatibility tests
chore(deps): update dependencies
```

### PR Description Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)

Add screenshots here

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated
- [ ] All tests passing
```

### Review Process

1. **Automated Checks**
   - CI/CD pipeline runs
   - Tests must pass
   - Linting must pass
   - Build must succeed

2. **Code Review**
   - At least one maintainer approval required
   - Address all review comments
   - Keep discussions professional

3. **Merge**
   - Squash and merge for clean history
   - Delete branch after merge

---

## Issue Guidelines

### Creating Issues

#### Bug Reports

```markdown
**Describe the bug**
A clear description of the bug

**To Reproduce**
Steps to reproduce:

1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What should happen

**Screenshots**
If applicable

**Environment**

- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 96]
- Version: [e.g., 1.0.0]

**Additional context**
Any other relevant information
```

#### Feature Requests

```markdown
**Is your feature request related to a problem?**
Description of the problem

**Describe the solution you'd like**
Clear description of desired feature

**Describe alternatives you've considered**
Other solutions you've thought about

**Additional context**
Mockups, examples, etc.
```

### Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `priority: high` - High priority
- `priority: low` - Low priority
- `wontfix` - Won't be fixed

---

## Development Workflow

### Branch Naming

```
feature/add-user-profile
fix/login-redirect-bug
docs/update-api-docs
refactor/optimize-queries
test/add-matching-tests
```

### Commit Messages

Follow conventional commits:

```bash
# Feature
git commit -m "feat(matching): add skill-based filtering"

# Bug fix
git commit -m "fix(auth): resolve token expiration issue"

# Documentation
git commit -m "docs(readme): add setup instructions"

# Refactoring
git commit -m "refactor(api): simplify error handling"

# Tests
git commit -m "test(matching): add edge case tests"
```

### Git Workflow

```bash
# 1. Create feature branch
git checkout -b feature/my-feature

# 2. Make changes and commit
git add .
git commit -m "feat: add new feature"

# 3. Keep branch updated
git fetch upstream
git rebase upstream/main

# 4. Push to your fork
git push origin feature/my-feature

# 5. Create pull request on GitHub
```

---

## Code Review Guidelines

### For Reviewers

- Be respectful and constructive
- Explain the "why" behind suggestions
- Approve when ready, request changes if needed
- Respond to questions promptly

### For Contributors

- Be open to feedback
- Ask questions if unclear
- Make requested changes promptly
- Thank reviewers for their time

---

## Community

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and ideas
- **Discord**: Real-time chat and support
- **Twitter**: Updates and announcements

### Getting Help

- Check existing documentation
- Search closed issues
- Ask in GitHub Discussions
- Join our Discord server

---

## Recognition

Contributors are recognized in:

- README.md contributors section
- Release notes
- Project website

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Questions?

Feel free to reach out:

- Email: contribute@hackmate.com
- Discord: [Join our server](https://discord.gg/hackmate)
- Twitter: [@hackmate](https://twitter.com/hackmate)

---

**Thank you for contributing to HackMate! 🚀**

_Last Updated: 2026-05-11_
