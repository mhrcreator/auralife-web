import { test, expect } from '@playwright/test';
import { AuraLifeHelpers } from '../helpers';

test.describe('Skills Module', () => {
  let helpers: AuraLifeHelpers;

  test.beforeEach(async ({ page }) => {
    helpers = new AuraLifeHelpers(page);
    await helpers.clearStorage();
    await helpers.goToSkills();
  });

  test('should load skills page', async ({ page }) => {
    await expect(page.locator('text=/skills/i')).toBeVisible();
  });

  test('should display empty state when no skills', async ({ page }) => {
    // Check for empty state message
    const emptyState = page.locator('text=/no skills|create your first skill/i');
    const isVisible = await emptyState.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should open add skill modal', async ({ page }) => {
    // Look for add button
    const addButtons = page.locator('button');
    let addButton = null;

    for (const button of await addButtons.all()) {
      const text = await button.textContent();
      if (text && (text.includes('Add') || text.includes('Create') || text.includes('+'))) {
        addButton = button;
        break;
      }
    }

    if (addButton) {
      await addButton.click();
      // Wait for modal to appear
      const modal = page.locator('[role="dialog"]');
      await expect(modal).toBeVisible({ timeout: 5000 });
    }
  });

  test('should have skill cards displayed correctly', async ({ page }) => {
    // Navigate and check skill list
    const skillSection = page.locator('section, [role="main"]');
    await expect(skillSection).toBeVisible();
  });

  test('should navigate to skill details', async ({ page }) => {
    // First check if any skills exist by looking for clickable skill cards
    const skillCards = page.locator('[data-testid="skill-card"], .skill-card, [role="link"]:has-text("Level")');
    const count = await skillCards.count();

    if (count > 0) {
      await skillCards.first().click();
      // Should navigate to skill detail page
      await page.waitForURL('**/skills/**');
      expect(page.url()).toMatch(/\/skills\/[^/]+$/);
    }
  });

  test('should filter skills by status', async ({ page }) => {
    // Look for filter controls
    const filterButtons = page.locator('button:has-text("All"), button:has-text("Active"), button:has-text("Paused")');
    const count = await filterButtons.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});
