# Watchlist E2E Tests

Automated end-to-end tests for the watchlist feature using Playwright.

## Test Coverage

### Core Functionality
- ✅ Navigation to watchlist page
- ✅ Adding movies to watchlist from home page
- ✅ Adding movies from detail pages
- ✅ Removing movies from watchlist
- ✅ Persisting data in localStorage

### Advanced Features
- ✅ Changing movie watch status (Want to Watch, Watching, Watched)
- ✅ Adding and saving personal notes (500 char limit)
- ✅ Filtering watchlist by status
- ✅ Status filter badge counters
- ✅ Export watchlist to JSON file
- ✅ Badge counter in navigation

## Running Tests

### Run all tests (headless)
```bash
npm test
```

### Run tests with UI mode (recommended for development)
```bash
npm run test:ui
```

### Run tests in headed mode (see browser)
```bash
npm run test:headed
```

### View test report
```bash
npm run test:report
```

### Run specific test file
```bash
npx playwright test e2e/watchlist.spec.ts
```

### Run specific test by name
```bash
npx playwright test -g "should add movie to watchlist"
```

## Test Configuration

- **Browser**: Chromium (can be extended to Firefox, WebKit)
- **Base URL**: http://localhost:5176
- **Test Directory**: `./e2e`
- **Retries**: 2 (in CI), 0 (local)
- **Reporter**: HTML report

## Prerequisites

1. **Dev server must be running** on http://localhost:5176
   - Playwright config automatically starts it if not running
   - Or manually start with: `npm run dev`

2. **TMDB API Key** must be configured in `.env`
   ```env
   VITE_API_KEY=your_tmdb_api_key
   VITE_TMDB_API_BASE_URL=https://api.themoviedb.org/3
   ```

## Test Structure

```
e2e/
├── watchlist.spec.ts    # Main watchlist feature tests
└── README.md           # This file
```

## Key Test Patterns

### localStorage Clearing
Each test starts with a clean slate:
```typescript
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});
```

### Waiting for API Data
```typescript
await page.waitForSelector('[class*="MovieCard"]', { timeout: 10000 });
```

### Handling Dialogs
```typescript
page.on('dialog', dialog => dialog.accept());
```

### Testing Downloads
```typescript
const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: /export/i }).click();
const download = await downloadPromise;
```

## Debugging Tests

### Debug mode
```bash
npx playwright test --debug
```

### Show trace viewer
```bash
npx playwright show-trace trace.zip
```

### VS Code Extension
Install the [Playwright VS Code extension](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright) for:
- Running tests from editor
- Setting breakpoints
- Step-by-step debugging

## CI/CD Integration

Example GitHub Actions workflow:

```yaml
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### Tests timing out
- Increase timeout in test: `test.setTimeout(60000)`
- Check dev server is running
- Verify API key is configured

### Element not found
- Use `await page.waitForSelector()` for dynamic content
- Check selectors match actual DOM structure
- Use Playwright Inspector: `npx playwright test --debug`

### localStorage not persisting
- Ensure `await page.waitForTimeout()` after actions
- Check browser context isolation

## Future Enhancements

- [ ] Import watchlist tests (file upload)
- [ ] Multi-browser testing (Firefox, Safari)
- [ ] Visual regression tests
- [ ] Performance testing (Lighthouse)
- [ ] Accessibility testing (axe-core)
- [ ] Mobile viewport testing
