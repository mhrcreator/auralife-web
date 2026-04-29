import { test as base } from '@playwright/test';

type AuraLifeFixtures = {
  // Add custom fixtures here as needed
};

/**
 * Custom test fixture for Aura Life app
 * Extend this with common setup/teardown logic
 */
export const test = base.extend<AuraLifeFixtures>({
  // Define fixtures here
});

export { expect } from '@playwright/test';
