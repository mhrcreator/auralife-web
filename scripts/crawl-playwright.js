#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const baseArgIndex = process.argv.indexOf('--base-url');
const baseUrl = baseArgIndex !== -1 ? process.argv[baseArgIndex + 1] : process.env.BASE_URL || 'http://localhost:3001';
const maxPagesArgIndex = process.argv.indexOf('--max-pages');
const maxPages = maxPagesArgIndex !== -1 ? parseInt(process.argv[maxPagesArgIndex + 1], 10) : (process.env.MAX_PAGES ? parseInt(process.env.MAX_PAGES, 10) : 200);

function normalizeLink(href, base) {
  try {
    const u = new URL(href, base);
    return u.href.split('#')[0];
  } catch (e) {
    return null;
  }
}

(async () => {
  console.log(`Crawl starting: ${baseUrl} (max pages ${maxPages})`);
  const browser = await chromium.launch({ args: ['--no-sandbox'], headless: true });
  const context = await browser.newContext();

  const visited = new Set();
  const queue = [baseUrl];
  const reports = [];

  while (queue.length && visited.size < maxPages) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);

    const pageReport = { url, status: null, console: [], errors: [], links: [], screenshot: null };

    const page = await context.newPage();

    page.on('console', (msg) => {
      const text = msg.text();
      pageReport.console.push({ type: msg.type(), text });
      if (msg.type() === 'error') pageReport.errors.push(text);
    });

    page.on('pageerror', (err) => {
      pageReport.errors.push(err.message || String(err));
    });

    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      pageReport.status = resp ? resp.status() : null;

      const anchors = await page.$$eval('a[href]', (els) => els.map((e) => e.href));
      const base = new URL(baseUrl);
      const links = anchors
        .map((h) => normalizeLink(h, base))
        .filter((h) => !!h)
        .filter((h) => {
          try {
            const u = new URL(h);
            return u.origin === base.origin && !u.pathname.startsWith('/_next');
          } catch (e) {
            return false;
          }
        });

      pageReport.links = [...new Set(links)];

      for (const link of pageReport.links) {
        if (!visited.has(link) && !queue.includes(link)) queue.push(link);
      }

      // Save a small screenshot for debugging
      try {
        const filename = encodeURIComponent(new URL(url).pathname.replace(/\//g, '_') || 'root');
        const screenshotDir = path.join(process.cwd(), 'crawl-screenshots');
        await fs.promises.mkdir(screenshotDir, { recursive: true });
        const screenshotPath = path.join(screenshotDir, `${filename}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: false });
        pageReport.screenshot = screenshotPath;
      } catch (e) {
        // ignore screenshot errors
      }
    } catch (e) {
      pageReport.errors.push(e.message || String(e));
    } finally {
      try {
        await page.close();
      } catch (e) {}
      reports.push(pageReport);
      console.log(`Visited: ${url} — status=${pageReport.status} errors=${pageReport.errors.length}`);
    }
  }

  await browser.close();

  const outPath = path.join(process.cwd(), 'crawl-report.json');
  await fs.promises.writeFile(outPath, JSON.stringify({ baseUrl, visited: Array.from(visited), reports }, null, 2));
  console.log(`Crawl finished. Visited ${visited.size} pages. Report saved to ${outPath}`);
})();
