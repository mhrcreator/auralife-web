import { Page } from '@playwright/test';

/**
 * Test data generators and utilities
 */

export class TestDataGenerator {
  /**
   * Generate random skill name
   */
  static generateSkillName(): string {
    const skills = ['Python', 'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Node.js', 'Go', 'Rust'];
    return skills[Math.floor(Math.random() * skills.length)] + Date.now();
  }

  /**
   * Generate random emoji
   */
  static generateEmoji(): string {
    const emojis = ['⚡', '🐍', '🚀', '📚', '💻', '🎨', '🔧', '🎯', '📊'];
    return emojis[Math.floor(Math.random() * emojis.length)];
  }

  /**
   * Generate random color hex
   */
  static generateColor(): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * Generate role name
   */
  static generateRoleName(): string {
    const roles = ['Developer', 'Designer', 'Manager', 'Learner', 'Leader', 'Analyst'];
    return roles[Math.floor(Math.random() * roles.length)] + '-' + Date.now();
  }
}

/**
 * Common test utilities
 */
export class TestUtils {
  /**
   * Wait and check if element contains text
   */
  static async elementContainsText(page: Page, selector: string, text: string, timeout = 5000): Promise<boolean> {
    try {
      await page.locator(selector, { has: page.locator(`text=${text}`) }).waitFor({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Count elements
   */
  static async countElements(page: Page, selector: string): Promise<number> {
    return await page.locator(selector).count();
  }

  /**
   * Get all text content from elements
   */
  static async getElementsText(page: Page, selector: string): Promise<string[]> {
    const elements = page.locator(selector);
    const count = await elements.count();
    const texts: string[] = [];

    for (let i = 0; i < count; i++) {
      const text = await elements.nth(i).textContent();
      if (text) texts.push(text.trim());
    }

    return texts;
  }

  /**
   * Verify page title
   */
  static async verifyPageTitle(page: Page, title: string | RegExp): Promise<boolean> {
    try {
      await page.locator(`h1:has-text("${title}")`).waitFor({ timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Simulate user typing
   */
  static async typeWithDelay(page: Page, selector: string, text: string, delayMs = 50): Promise<void> {
    const input = page.locator(selector);
    await input.click();

    for (const char of text) {
      await input.type(char);
      await page.waitForTimeout(delayMs);
    }
  }
}
