# 🤖 Playwright MCP Quick Start

## What is Playwright MCP?

Playwright MCP (Model Context Protocol) allows Claude AI to control your browser for testing and debugging.

---

## ⚡ 5-Minute Quick Start

### 1. Ensure dev server is running

```bash
npm run dev
```

Open browser at http://localhost:3000

### 2. Verify MCP configuration

Check `.kiro/settings/mcp.json` exists with Playwright MCP settings.

### 3. Start using Playwright MCP with Claude

Ask Claude:

```
"Navigate to http://localhost:3000/skills and take a screenshot"
"Click the 'Add Skill' button and show me the form"
"Fill in the skill form with name 'JavaScript' and emoji '⚡'"
"Test the skill creation flow end-to-end"
```

---

## 🚀 Running Automated Tests

### Run all tests

```bash
npm test
```

### Watch mode (re-run on file changes)

```bash
npm run test:ui
```

### Headed mode (see browser)

```bash
npm run test:headed
```

### Debug mode (step through)

```bash
npm run test:debug
```

### View results

```bash
npm run test:report
```

---

## 📂 Test Files

- `e2e/tests/01-homepage.spec.ts` — Homepage tests
- `e2e/tests/02-skills.spec.ts` — Skills module
- `e2e/tests/03-roles.spec.ts` — Roles module
- `e2e/tests/04-reports.spec.ts` — Reports/analytics
- `e2e/tests/05-offline-capability.spec.ts` — Offline features

---

## 🎯 Common Commands

```bash
# Run specific test file
npx playwright test e2e/tests/02-skills.spec.ts

# Run single test
npx playwright test -g "should load skills page"

# Run on specific browser
npx playwright test --project=chromium
npx playwright test --project="Mobile Chrome"

# Debug single test
npx playwright test 01-homepage.spec.ts --debug

# Generate traces
npx playwright test --trace=on

# Run with full verbosity
npx playwright test --verbose

# Generate coverage (requires plugin)
npx playwright test --coverage
```

---

## 📊 Helper Functions

Use `AuraLifeHelpers` class in tests:

```typescript
import { AuraLifeHelpers } from '../helpers';

const helpers = new AuraLifeHelpers(page);

// Navigation
await helpers.goToHome();
await helpers.goToSkills();
await helpers.goToRoles();
await helpers.goToRoadmap();
await helpers.goToReports();

// Operations
await helpers.createSkill('Python', '🐍', '#3776ab');
const exists = await helpers.skillExists('Python');
await helpers.clearStorage();
await helpers.screenshot('debug-image');
```

---

## 🔍 MCP Features Available

Claude can use these browser actions through MCP:

✅ `browser_navigate` — Go to URLs
✅ `browser_screenshot` — Take screenshots
✅ `browser_click` — Click elements
✅ `browser_type` — Type text
✅ `browser_scroll` — Scroll page
✅ `browser_wait_for` — Wait for elements
✅ `browser_close` — Close browser
✅ `browser_fill` — Fill forms
✅ `browser_press` — Press keys
✅ `browser_locator` — Find elements
✅ `browser_evaluate` — Run JavaScript

---

## 🐛 Debugging

### Enable trace viewer

```bash
npx playwright test --trace=on
npx playwright show-trace trace.zip
```

### View videos of failed tests

```bash
npx playwright show-report
```

### Use Playwright Inspector

```bash
npx playwright test --debug
```

Then:
- Step through test
- Inspect elements in DevTools
- Try selectors in console

### Check logs

```bash
cat .playwright-mcp/console-*.log
cat .playwright-mcp/page-*.yml
```

---

## ✅ Next Steps

1. ✅ Run `npm install` (Playwright already in package.json)
2. ✅ Run `npx playwright install` (downloads browsers)
3. ✅ Run `npm run dev` (start app)
4. ✅ Run `npm test` (run tests)
5. ✅ Ask Claude to interact with the app via MCP

---

## 📖 Full Documentation

See [PLAYWRIGHT_MCP_SETUP.md](./PLAYWRIGHT_MCP_SETUP.md) for detailed guide.

---

**Ready to test! 🎉**
