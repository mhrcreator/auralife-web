import { Page, expect } from '@playwright/test';

/**
 * Helper functions for Aura Life app testing
 */
export class AuraLifeHelpers {
  constructor(private page: Page) { }

  /**
   * Navigate to home page
   */
  async goToHome() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Skills page
   */
  async goToSkills() {
    await this.page.goto('/skills');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Roles page
   */
  async goToRoles() {
    await this.page.goto('/roles');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Roadmap page
   */
  async goToRoadmap() {
    await this.page.goto('/roadmap');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Reports page
   */
  async goToReports() {
    await this.page.goto('/reports');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Create a new skill
   */
  async createSkill(name: string, iconEmoji: string, color: string) {
    // Click add button (adjust selector based on actual UI)
    const addButton = this.page.locator('button:has-text("Add Skill")');
    if (await addButton.isVisible()) {
      await addButton.click();
    } else {
      const addIcon = this.page.locator('[data-testid="add-skill-button"]');
      await addIcon.click();
    }

    // Wait for modal
    await this.page.waitForSelector('[role="dialog"]');

    // Fill in skill form
    await this.page.fill('input[placeholder*="Skill name"]', name);
    await this.page.fill('input[placeholder*="icon"]', iconEmoji);

    // Click save
    const saveButton = this.page.locator('button:has-text("Create")');
    await saveButton.click();

    // Wait for modal to close
    await this.page.waitForSelector('[role="dialog"]', { state: 'hidden' });
  }

  /**
   * Check if skill exists in the list
   */
  async skillExists(skillName: string) {
    return await this.page.locator(`text=${skillName}`).isVisible();
  }

  /**
   * Clear localStorage
   */
  async clearStorage() {
    await this.page.evaluate(() => localStorage.clear());
  }

  /**
   * Take a screenshot for debugging
   */
  async screenshot(name: string) {
    await this.page.screenshot({ path: `screenshots/${name}.png` });
  }

  /**
   * Wait for element and verify it's visible
   */
  async waitForElement(selector: string, timeout = 5000) {
    await this.page.waitForSelector(selector, { timeout });
    const element = this.page.locator(selector);
    await expect(element).toBeVisible();
    return element;
  }
}
