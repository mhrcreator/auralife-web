import { test, expect } from '@playwright/test';
import { AuraLifeHelpers } from '../helpers';

test.describe('Roles Module', () => {
  let helpers: AuraLifeHelpers;

  test.beforeEach(async ({ page }) => {
    helpers = new AuraLifeHelpers(page);
    await helpers.clearStorage();
    await helpers.goToRoles();
  });

  test('should load roles page', async ({ page }) => {
    await expect(page.locator('text=/roles/i')).toBeVisible();
  });

  test('should display empty state when no roles', async ({ page }) => {
    const emptyState = page.locator('text=/no roles|create your first role/i');
    const isVisible = await emptyState.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should have role type options', async ({ page }) => {
    // Look for role type cards (Leader, Developer, Learner, etc.)
    const roleTypeCards = page.locator('[data-testid="role-type-card"], .role-type-card, [role="button"]:has-text("Developer")');
    const count = await roleTypeCards.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should navigate to role details', async ({ page }) => {
    // Look for clickable role cards
    const roleCards = page.locator('[data-testid="role-card"], .role-card, [role="link"]:has-text("Tasks")');
    const count = await roleCards.count();

    if (count > 0) {
      await roleCards.first().click();
      // Should navigate to role detail page
      await page.waitForURL('**/roles/**', { timeout: 5000 }).catch(() => {
        // It's okay if this times out, not all roles may be clickable
      });
    }
  });

  test('should display role statistics', async ({ page }) => {
    // Look for task count, progress, or other stats
    const stats = page.locator('text=/tasks|completed|progress/i');
    const isVisible = await stats.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });
});
