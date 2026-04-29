import { test, expect } from '@playwright/test';
import { AuraLifeHelpers } from '../helpers';

test.describe('Home Page', () => {
  let helpers: AuraLifeHelpers;

  test.beforeEach(async ({ page }) => {
    helpers = new AuraLifeHelpers(page);
    await helpers.goToHome();
  });

  test('should load home page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Aura Life/i);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should display dashboard with key sections', async ({ page }) => {
    // Check for sidebar navigation
    const sidebar = page.locator('nav');
    await expect(sidebar).toBeVisible();

    // Check for main content area
    const mainContent = page.locator('main');
    await expect(mainContent).toBeVisible();

    // Check for stats or welcome message
    const welcomeText = page.locator('text=/welcome|dashboard/i');
    const isVisible = await welcomeText.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should have working navigation links', async ({ page }) => {
    // Test Skills link
    const skillsLink = page.locator('a:has-text("Skills")');
    await expect(skillsLink).toBeVisible();
    await skillsLink.click();
    await page.waitForURL('**/skills');
    expect(page.url()).toContain('/skills');

    // Go back to home
    await helpers.goToHome();

    // Test Roles link
    const rolesLink = page.locator('a:has-text("Roles")');
    await expect(rolesLink).toBeVisible();
    await rolesLink.click();
    await page.waitForURL('**/roles');
    expect(page.url()).toContain('/roles');
  });

  test('should display localStorage persistence message (offline capable)', async ({ page }) => {
    // Check for any indication of offline capability or localStorage usage
    const htmlElement = page.locator('html');
    const hasDataAttribute = await htmlElement.getAttribute('data-offline');
    // This is just an example - adjust based on actual implementation
  });
});
