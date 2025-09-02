# Testing Documentation

This document outlines the comprehensive testing strategy for Gallery 2.0, including unit tests, integration tests, end-to-end tests, and component documentation.

## Testing Strategy Overview

Our testing approach follows the testing pyramid principle:
- **Unit Tests (70%)**: Fast, isolated tests for individual functions and components
- **Integration Tests (20%)**: Tests for API endpoints and component interactions
- **End-to-End Tests (10%)**: Critical user journey tests

## Test Categories

### 1. Unit Tests

#### Component Tests
Located in `src/components/__tests__/`

**Coverage:**
- Component rendering and props
- User interactions (clicks, form submissions)
- State management and effects
- Error handling and edge cases
- Accessibility features

**Example:**
```tsx
// src/components/__tests__/work-card.test.tsx
test('displays work information correctly', () => {
  render(<WorkCard work={mockWork} />);
  expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
});
```

#### Utility Function Tests
Located in `src/lib/**/__tests__/`

**Coverage:**
- Data transformation functions
- Validation schemas
- API client methods
- Error handling utilities
- Unit conversion functions

**Example:**
```tsx
// src/lib/utils/__tests__/units.test.ts
test('converts square meters to square feet', () => {
  const result = convertArea({ value: 100, unit: 'm2' }, 'ft2');
  expect(result.value).toBeCloseTo(1076, 0);
});
```

### 2. Integration Tests

#### API Endpoint Tests
Located in `src/app/api/__tests__/`

**Coverage:**
- Request/response handling
- Validation and error responses
- Database operations
- Authentication and authorization
- Rate limiting and security

**Example:**
```tsx
// src/app/api/__tests__/errors.test.ts
test('should accept valid error data', async () => {
  const response = await errorsPost(request);
  expect(response.status).toBe(200);
});
```

#### Service Integration Tests
Located in `src/lib/api/__tests__/`

**Coverage:**
- External API integration
- Data fetching and caching
- Error handling and retries
- Hybrid data merging

### 3. End-to-End Tests

#### Critical User Journeys
Located in `cypress/e2e/`

**Coverage:**
- Homepage discovery flow
- Work detail and contact flow
- Category filtering and search
- Form submissions and validations
- Responsive design testing

**Example:**
```tsx
// cypress/e2e/homepage-discovery.cy.ts
it('should navigate to category page when "More" is clicked', () => {
  cy.get('[data-testid="category-more-button"]').first().click();
  cy.url().should('include', '/categories/');
});
```

## Test Configuration

### Jest Configuration
```javascript
// jest.config.js
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
}
```

### Cypress Configuration
```typescript
// cypress.config.ts
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    viewportWidth: 1280,
    viewportHeight: 720,
  },
})
```

## Running Tests

### Unit Tests
```bash
# Run all unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### End-to-End Tests
```bash
# Run E2E tests headlessly
npm run test:e2e

# Open Cypress UI
npm run test:e2e:open

# Run component tests
npm run test:component
```

### All Tests
```bash
# Run all test suites
npm run test:all
```

## Test Data and Mocking

### Mock Data
Located in `src/__mocks__/` and `cypress/fixtures/`

**Mock Objects:**
- VRWork data
- Author profiles
- API responses
- User interactions

### Mocking Strategy
- **External APIs**: Mock with Jest or Cypress intercepts
- **Supabase**: Mock client methods and responses
- **Next.js**: Mock router and image components
- **Third-party libraries**: Mock with Jest

## Accessibility Testing

### Automated Testing
```tsx
import { axe, toHaveNoViolations } from 'jest-axe';

test('should not have accessibility violations', async () => {
  const { container } = render(<WorkCard work={mockWork} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing Checklist
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility
- [ ] Color contrast meets WCAG standards
- [ ] Focus indicators are visible
- [ ] ARIA labels are appropriate

## Performance Testing

### Core Web Vitals
- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### Testing Tools
- Lighthouse CI for automated performance testing
- Bundle analyzer for code splitting analysis
- React DevTools Profiler for component performance

## Test Coverage Goals

### Coverage Targets
- **Overall Coverage**: > 80%
- **Component Coverage**: > 90%
- **Utility Functions**: > 95%
- **API Endpoints**: > 85%

### Coverage Reports
```bash
# Generate coverage report
npm run test:coverage

# View coverage report
open coverage/lcov-report/index.html
```

## Continuous Integration

### GitHub Actions Workflow
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Run unit tests
        run: npm run test:coverage
      - name: Run E2E tests
        run: npm run test:e2e
```

## Test Maintenance

### Regular Tasks
- Update test data when API changes
- Review and update E2E tests for UI changes
- Maintain mock implementations
- Update accessibility tests for new components

### Best Practices
1. **Test Naming**: Use descriptive test names
2. **Test Organization**: Group related tests in describe blocks
3. **Test Data**: Use realistic mock data
4. **Assertions**: Make specific, meaningful assertions
5. **Cleanup**: Properly clean up after tests

## Debugging Tests

### Jest Debugging
```bash
# Debug specific test
npm run test -- --testNamePattern="work card" --verbose

# Debug with Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Cypress Debugging
```bash
# Open Cypress with debugging
npm run test:e2e:open

# Run specific test file
npx cypress run --spec "cypress/e2e/homepage-discovery.cy.ts"
```

## Test Documentation Standards

### Component Test Documentation
Each component test file should include:
- Purpose and scope of tests
- Mock data setup
- Test scenarios covered
- Known limitations or edge cases

### API Test Documentation
Each API test file should include:
- Endpoint functionality tested
- Request/response formats
- Error scenarios covered
- Authentication requirements

## Related Documentation

- [Component Documentation](../components/README.md)
- [API Documentation](../api/README.md)
- [Development Guidelines](../development/README.md)
- [Deployment Guide](../deployment/README.md)