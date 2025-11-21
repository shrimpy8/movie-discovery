import { test, expect } from '@playwright/test';

test.describe('Watchlist Feature', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('should navigate to watchlist page and show empty state', async ({ page }) => {
    await page.goto('/watchlist');

    // Wait for page to load
    await page.waitForLoadState('domcontentloaded');

    // Should show empty state using data-testid
    await expect(page.getByTestId('empty-watchlist')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Your Watchlist is Empty')).toBeVisible();
    await expect(page.getByRole('link', { name: /browse movies/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /browse tv shows/i })).toBeVisible();
  });

  test('should add movie to watchlist from home page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Check if movies loaded
    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Find first bookmark button and click it
    const bookmarkButton = page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first();
    await bookmarkButton.waitFor({ state: 'visible', timeout: 10000 });
    await bookmarkButton.click();

    // Wait for state to update
    await page.waitForTimeout(500);

    // Navigate to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');

    // Should show 1 item using data-testid
    await expect(page.getByTestId('watchlist-count')).toHaveText('1 item saved', { timeout: 10000 });

    // Should display a movie card with "Added:" text
    await expect(page.getByText(/added:/i).first()).toBeVisible();
  });

  test('should remove movie from watchlist', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add a movie first
    const bookmarkButton = page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first();
    await bookmarkButton.click();
    await page.waitForTimeout(500);

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('watchlist-count')).toHaveText('1 item saved');

    // Hover over card to show remove button
    const card = page.getByText(/added:/i).first().locator('..').locator('..').locator('..');
    await card.hover();

    // Click remove button - accept confirmation dialog
    page.once('dialog', dialog => dialog.accept());
    const removeButton = page.locator('button[aria-label*="Remove from watchlist"]').first();
    await removeButton.click();

    // Should show empty state
    await expect(page.getByTestId('empty-watchlist')).toBeVisible({ timeout: 10000 });
  });

  test('should change movie status', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add a movie
    await page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first().click();
    await page.waitForTimeout(500);

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');

    // Wait for watchlist to load
    await expect(page.getByTestId('watchlist-count')).toBeVisible();

    // Find status dropdown
    const statusDropdown = page.locator('select').first();
    await expect(statusDropdown).toBeVisible({ timeout: 5000 });
    await expect(statusDropdown).toHaveValue('want_to_watch');

    // Change to "Watching"
    await statusDropdown.selectOption('watching');
    await page.waitForTimeout(300);
    await expect(statusDropdown).toHaveValue('watching');

    // Reload page - status should persist
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);

    const reloadedDropdown = page.locator('select').first();
    await expect(reloadedDropdown).toBeVisible();
    await expect(reloadedDropdown).toHaveValue('watching');
  });

  test('should add and save notes', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add a movie
    await page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first().click();
    await page.waitForTimeout(500);

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');

    // Wait for page to load completely
    await expect(page.getByTestId('watchlist-count')).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(1000); // Extra wait for React render

    // Find notes textarea with increased timeout and better waits
    const notesField = page.locator('textarea[placeholder*="Add notes"]').first();
    await notesField.waitFor({ state: 'visible', timeout: 10000 });
    await notesField.scrollIntoViewIfNeeded();
    await notesField.click({ force: true });
    await notesField.fill('This is a great movie!');

    // Trigger blur to save notes (press Tab to move focus away)
    await notesField.blur();
    await page.waitForTimeout(500);

    // Reload page - notes should persist
    await page.reload();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const reloadedNotes = page.locator('textarea[placeholder*="Add notes"]').first();
    await expect(reloadedNotes).toBeVisible({ timeout: 10000 });
    await expect(reloadedNotes).toHaveValue('This is a great movie!');
  });

  test('should filter by status', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const movieCount = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count();
    if (movieCount < 3) {
      test.skip('Skipping: Not enough movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add 3 movies
    const bookmarkButtons = page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]');
    for (let i = 0; i < 3; i++) {
      await bookmarkButtons.nth(i).click();
      await page.waitForTimeout(300);
    }

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('watchlist-count')).toHaveText('3 items saved');

    // Change statuses
    const dropdowns = page.locator('select');
    await dropdowns.nth(0).selectOption('watching');
    await page.waitForTimeout(300);
    await dropdowns.nth(1).selectOption('watched');
    await page.waitForTimeout(300);

    // Click "Watching" filter
    await page.getByRole('button', { name: /^watching/i }).click();
    await page.waitForTimeout(500);

    // Should show only 1 item in the count on the filter button
    const watchingButton = page.getByRole('button', { name: /^watching/i });
    await expect(watchingButton).toContainText('(1)');
  });

  test('should export watchlist', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add a movie
    await page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first().click();
    await page.waitForTimeout(500);

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');

    // Wait for page to load
    await expect(page.getByTestId('watchlist-count')).toBeVisible();

    // Set up download listener
    const downloadPromise = page.waitForEvent('download');

    // Click export button
    const exportButton = page.getByRole('button', { name: /export/i });
    await expect(exportButton).toBeVisible({ timeout: 5000 });
    await exportButton.click();

    // Wait for download
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/tmovies-watchlist-.*\.json/);
  });

  test('should persist data in localStorage', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Add a movie
    await page.locator('button[title*="Add to watchlist"], button[aria-label*="Add to watchlist"]').first().click();
    await page.waitForTimeout(500);

    // Check localStorage
    const watchlistData = await page.evaluate(() => {
      return localStorage.getItem('tmovies_watchlist');
    });

    expect(watchlistData).not.toBeNull();
    const parsedData = JSON.parse(watchlistData!);
    expect(parsedData).toHaveLength(1);
    expect(parsedData[0]).toHaveProperty('id');
    expect(parsedData[0]).toHaveProperty('category');
    expect(parsedData[0]).toHaveProperty('status', 'want_to_watch');
    expect(parsedData[0]).toHaveProperty('addedAt');
    expect(parsedData[0]).toHaveProperty('notes', '');
  });

  test('should add movie from detail page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const hasMovies = await page.locator('a[href*="/movie/"], a[href*="/tv/"]').count() > 0;
    if (!hasMovies) {
      test.skip('Skipping: No movies loaded (check TMDB API key in .env)');
      return;
    }

    // Click first movie
    const firstMovieLink = page.locator('a[href*="/movie/"], a[href*="/tv/"]').first();
    await firstMovieLink.click();

    // Wait for detail page
    await page.waitForURL(/\/(movie|tv)\/\d+/);
    await page.waitForLoadState('networkidle');

    // Click bookmark button on detail page
    const bookmarkButton = page.locator('button[aria-label*="Add to watchlist"]').first();
    await bookmarkButton.waitFor({ state: 'visible', timeout: 10000 });
    await bookmarkButton.click();

    // Should show "Saved" text
    await expect(page.getByText(/saved/i)).toBeVisible({ timeout: 5000 });

    // Go to watchlist
    await page.goto('/watchlist');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('watchlist-count')).toHaveText('1 item saved', { timeout: 10000 });
  });
});
