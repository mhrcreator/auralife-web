# 🎭 Playwright MCP Setup Guide — Aura Life Web

> Complete Playwright and MCP (Model Context Protocol) setup for Aura Life Web test automation and AI-assisted testing.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running Tests](#running-tests)
5. [Test Structure](#test-structure)
6. [MCP Integration](#mcp-integration)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This project now includes:

- ✅ **Playwright Config** (`playwright.config.ts`) — Multi-browser testing setup
- ✅ **Test Fixtures** (`e2e/fixtures/index.ts`) — Custom test utilities
- ✅ **Helper Functions** (`e2e/helpers.ts`) — Aura Life-specific test helpers
- ✅ **Example Tests** — 5 test suites covering all major features
- ✅ **MCP Integration** — AI-assisted testing via Model Context Protocol
- ✅ **npm Scripts** — Ready-to-use test commands

---

## 🚀 Installation

### 1. Playwright is already installed

Check if Playwright is in your `devDependencies`:

```bash
npm ls @playwright/test
```

If not installed, run:

```bash
npm install -D @playwright/test @playwright/mcp
```

### 2. Install Playwright browsers

```bash
npx playwright install
```

This downloads Chromium, Firefox, and WebKit.

### 3. Verify installation

```bash
npx playwright --version
```

---

## ⚙️ Configuration

### File Structure

```
auralife-web/
├── playwright.config.ts          # Main Playwright configuration
├── e2e/
│   ├── fixtures/
│   │   └── index.ts              # Custom test fixtures
│   ├── helpers.ts                # Aura Life test helpers
│   └── tests/
│       ├── 01-homepage.spec.ts   # Homepage tests
│       ├── 02-skills.spec.ts     # Skills module tests
│       ├── 03-roles.spec.ts      # Roles module tests
│       ├── 04-reports.spec.ts    # Reports module tests
│       └── 05-offline-capability.spec.ts # Offline tests
├── .kiro/settings/
│   └── mcp.json                  # MCP server configuration
└── package.json                  # npm scripts & dependencies
```

### playwright.config.ts

Key configurations:

```typescript
// Test directory
testDir: './e2e',

// Base URL for navigation
baseURL: 'http://localhost:3000',

// Browsers
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
]

// Automatically start dev server
webServer: {
  command: 'npm run dev',
  url: 'http://localhost:3000',
}
```

### MCP Configuration (.kiro/settings/mcp.json)

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"],
      "env": {
        "PLAYWRIGHT_BASE_URL": "http://localhost:3000",
        "PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD": "0"
      },
      "autoApprove": [
        "browser_navigate",
        "browser_screenshot",
        "browser_click",
        "browser_type",
        "browser_scroll",
        "browser_wait_for",
        "browser_close",
        "browser_fill",
        "browser_press",
        "browser_locator",
        "browser_wait_for_navigation",
        "browser_wait_for_load_state",
        "browser_evaluate"
      ]
    }
  }
}
```

---

## 🧪 Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests in headed mode (see browser)
npm run test:headed

# Run tests in UI mode (interactive)
npm run test:ui

# Run tests in debug mode
npm run test:debug

# View test report
npm run test:report
```

### Run Specific Test Suite

```bash
# Run homepage tests
npx playwright test e2e/tests/01-homepage.spec.ts

# Run skills tests
npx playwright test e2e/tests/02-skills.spec.ts

# Run a single test
npx playwright test -g "should load skills page"
```

### Run on Specific Browser

```bash
# Chromium only
npx playwright test --project=chromium

# Firefox only
npx playwright test --project=firefox

# Mobile only
npx playwright test --project="Mobile Chrome"
```

### Run with Options

```bash
# Run with 1 worker (sequential)
npx playwright test --workers=1

# Run with retries disabled
npx playwright test --retries=0

# Run with verbose output
npx playwright test --verbose

# Run and generate trace
npx playwright test --trace=on
```

---

## 📂 Test Structure

### Test Suites

#### 01. Homepage Tests (`01-homepage.spec.ts`)

- ✅ Load home page successfully
- ✅ Display dashboard with key sections
- ✅ Have working navigation links
- ✅ Display offline capability indication

#### 02. Skills Module Tests (`02-skills.spec.ts`)

- ✅ Load skills page
- ✅ Display empty state when no skills
- ✅ Open add skill modal
- ✅ Have skill cards displayed correctly
- ✅ Navigate to skill details
- ✅ Filter skills by status

#### 03. Roles Module Tests (`03-roles.spec.ts`)

- ✅ Load roles page
- ✅ Display empty state when no roles
- ✅ Have role type options
- ✅ Navigate to role details
- ✅ Display role statistics

#### 04. Reports Module Tests (`04-reports.spec.ts`)

- ✅ Load reports page
- ✅ Display charts and statistics
- ✅ Display XP progress bar
- ✅ Show weekly statistics
- ✅ Display role task breakdown
- ✅ Show skill radar chart

#### 05. Offline Capability Tests (`05-offline-capability.spec.ts`)

- ✅ Persist data in localStorage
- ✅ Work without internet (offline)
- ✅ Survive page refresh with data intact
- ✅ Have no external API dependencies

### Helper Functions

Use `AuraLifeHelpers` class for common operations:

```typescript
import { AuraLifeHelpers } from '../helpers';
import { test } from '@playwright/test';

test('my test', async ({ page }) => {
  const helpers = new AuraLifeHelpers(page);

  // Navigate
  await helpers.goToHome();
  await helpers.goToSkills();
  await helpers.goToRoles();
  await helpers.goToRoadmap();
  await helpers.goToReports();

  // Create data
  await helpers.createSkill('JavaScript', '⚡', '#FFD700');

  // Check
  const exists = await helpers.skillExists('JavaScript');

  // Utilities
  await helpers.clearStorage();
  await helpers.screenshot('my-screenshot');
  const element = await helpers.waitForElement('button');
});
```

---

## 🤖 MCP Integration

### What is MCP?

**Model Context Protocol (MCP)** allows Claude and other AI tools to interact with Playwright for:

- 🔍 **AI-Assisted Test Discovery** — AI finds UI elements automatically
- 🤖 **Auto Test Generation** — AI generates test code
- 🔧 **Interactive Testing** — Real-time browser automation
- 📊 **Screenshot Analysis** — AI analyzes visual bugs
- 🐛 **Debugging** — AI navigates and reproduces bugs

### Using Playwright MCP with Claude

1. **Ensure MCP is configured** — Check `.kiro/settings/mcp.json`

2. **Start your app**:
   ```bash
   npm run dev
   ```

3. **Use Claude with MCP enabled**:
   - Claude can now control Playwright
   - Ask: "Navigate to /skills and take a screenshot"
   - Ask: "Find all buttons on the homepage"
   - Ask: "Create a test for the skill creation flow"

### Example MCP Prompts

```
"Open the app, go to /skills, and tell me what's on the page"

"Click the 'Add Skill' button and show me the modal"

"Create a test that adds a skill with name 'Python' and emoji '🐍'"

"Navigate through all pages (/roles, /roadmap, /reports) and take screenshots"

"Find any UI bugs by comparing the mobile and desktop layouts"
```

---

## ✨ Best Practices

### 1. Test Organization

```typescript
test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup before each test
  });

  test('should do something', async ({ page }) => {
    // Test code
  });
});
```

### 2. Use Helper Methods

```typescript
// ❌ Bad
await page.goto('/skills');
await page.waitForSelector('[data-testid="skill-card"]');

// ✅ Good
const helpers = new AuraLifeHelpers(page);
await helpers.goToSkills();
const element = await helpers.waitForElement('[data-testid="skill-card"]');
```

### 3. Wait for Network

```typescript
// ✅ Good practice
await page.goto('/');
await page.waitForLoadState('networkidle'); // Wait for network to settle
```

### 4. Clear State Between Tests

```typescript
test.beforeEach(async ({ page }) => {
  const helpers = new AuraLifeHelpers(page);
  await helpers.clearStorage(); // Fresh start
});
```

### 5. Handle Waits Properly

```typescript
// ✅ Wait for element with timeout
const element = await page.waitForSelector('button', { timeout: 5000 });

// ✅ Use locators (auto-wait)
await page.locator('button:has-text("Click me")').click();

// ✅ Safe visibility check
const isVisible = await page.locator('button').isVisible().catch(() => false);
```

### 6. Test Selectors

Always test your selectors to find elements:

```typescript
// In your test:
const button = page.locator('button:has-text("Add Skill")');
await expect(button).toBeVisible({ timeout: 5000 });
```

---

## 🐛 Troubleshooting

### Port 3000 Already in Use

```bash
# Kill the process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use a different port:
npx playwright test --baseURL=http://localhost:3001
```

### Playwright Browsers Not Installing

```bash
# Force reinstall
npx playwright install

# Or specific browser:
npx playwright install chromium
```

### Tests Timing Out

```bash
# Increase timeout
npx playwright test --timeout=30000

# Or in test:
test.setTimeout(30000);
```

### Selectors Not Found

```typescript
// Debug mode
npx playwright test --debug

// In debug mode, you can:
// - Step through tests
// - Inspect elements
// - Try selectors in console
```

### Screenshots/Videos Not Saving

```bash
# Check your playwright.config.ts has:
use: {
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
}

# View recordings:
npx playwright show-report
```

### MCP Not Connecting

```bash
# Verify MCP configuration
cat .kiro/settings/mcp.json

# Try running MCP directly:
npx @playwright/mcp@latest

# Check env vars:
echo %PLAYWRIGHT_BASE_URL%
```

---

## 📝 Example: Writing a New Test

```typescript
import { test, expect } from '@playwright/test';
import { AuraLifeHelpers } from '../helpers';

test.describe('My Feature', () => {
  let helpers: AuraLifeHelpers;

  test.beforeEach(async ({ page }) => {
    helpers = new AuraLifeHelpers(page);
    await helpers.clearStorage();
    await helpers.goToHome();
  });

  test('should perform my action', async ({ page }) => {
    // 1. Navigate
    await helpers.goToSkills();

    // 2. Interact
    const addButton = page.locator('button:has-text("Add")');
    await expect(addButton).toBeVisible();
    await addButton.click();

    // 3. Assert
    const modal = page.locator('[role="dialog"]');
    await expect(modal).toBeVisible();

    // 4. Screenshot (for debugging)
    await helpers.screenshot('add-skill-modal');
  });
});
```

---

## 🔗 Resources

- [Playwright Documentation](https://playwright.dev)
- [MCP Protocol](https://modelcontextprotocol.io)
- [Playwright API Reference](https://playwright.dev/docs/api/class-page)
- [Aura Life Project](https://github.com/yourusername/auralife-web)

---

## 📞 Support

For issues or questions:

1. Check `.playwright-mcp/` logs
2. Run `npm run test:debug` for interactive debugging
3. Enable verbose mode: `npx playwright test --verbose`
4. Check Playwright docs for specific selectors

---

**Happy Testing! 🎉**
