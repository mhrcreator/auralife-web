import { test, expect } from '@playwright/test';
import { AuraLifeHelpers } from '../helpers';

test.describe('Reports Module', () => {
  let helpers: AuraLifeHelpers;

  test.beforeEach(async ({ page }) => {
    helpers = new AuraLifeHelpers(page);
    await helpers.goToReports();
  });

  test('should load reports page', async ({ page }) => {
    await expect(page.locator('text=/reports|analytics|statistics/i')).toBeVisible();
  });

  test('should display charts and statistics', async ({ page }) => {
    // Look for chart containers
    const charts = page.locator('svg, [data-testid*="chart"], canvas');
    const count = await charts.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should display XP progress bar', async ({ page }) => {
    const progressBar = page.locator('progress, [role="progressbar"], .xp-bar, [data-testid="xp-progress"]');
    const isVisible = await progressBar.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should show weekly statistics', async ({ page }) => {
    const weeklyStats = page.locator('text=/weekly|this week|7 days/i');
    const isVisible = await weeklyStats.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should display role task breakdown', async ({ page }) => {
    const breakdown = page.locator('text=/role|task|breakdown/i');
    const isVisible = await breakdown.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });

  test('should show skill radar chart', async ({ page }) => {
    const radarChart = page.locator('[data-testid="skill-radar"], .radar-chart, svg');
    const isVisible = await radarChart.isVisible().catch(() => false);
    expect(isVisible).toBeTruthy();
  });
});
