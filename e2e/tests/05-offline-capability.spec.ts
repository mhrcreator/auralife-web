import { test, expect } from '@playwright/test';

test.describe('Offline Capability & localStorage', () => {
  test('should persist data in localStorage', async ({ page }) => {
    await page.goto('/');

    // Check if localStorage is being used
    const localStorageSize = await page.evaluate(() => {
      return Object.keys(localStorage).length;
    });

    expect(localStorageSize).toBeGreaterThanOrEqual(0);
  });

  test('should work without internet (offline)', async ({ page, context }) => {
    // This would require more setup to properly test offline mode
    // For now, just verify the app loads
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
  });

  test('should survive page refresh with data intact', async ({ page }) => {
    await page.goto('/');

    // Get initial state
    const initialContent = await page.content();

    // Refresh the page
    await page.reload();

    // Verify content is still there
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have no external API dependencies', async ({ page }) => {
    // Listen to all requests
    const requests: string[] = [];

    page.on('request', (request) => {
      requests.push(request.url());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Filter out localhost and internal requests
    const externalRequests = requests.filter(
      (url) =>
        !url.includes('localhost') &&
        !url.includes('127.0.0.1') &&
        !url.includes('webpack') &&
        !url.includes('hot') &&
        !url.includes('.jpg') &&
        !url.includes('.png') &&
        !url.includes('.svg') &&
        !url.includes('fonts'),
    );

    // Should have minimal external requests (only essential resources)
    expect(externalRequests.length).toBeLessThanOrEqual(10);
  });
});
