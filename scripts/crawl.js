const fs = require('fs');
const { chromium } = require('playwright');

const base = process.env.BASE_URL || 'http://localhost:3001';
const maxDepth = parseInt(process.env.MAX_DEPTH || '2', 10);

function normalizeUrl(href) {
  try {
    const u = new URL(href, base);
    // only crawl same-origin
    if (u.origin !== new URL(base).origin) return null;
    return u.href.replace(/#.*$/, '');
  } catch (e) {
    return null;
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const visited = new Set();
  const queue = [{ url: base, depth: 0 }];
  const report = [];

  while (queue.length) {
    const { url, depth } = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);

    let consoleMsgs = [];
    let pageErrors = [];

    const consoleHandler = (msg) => {
      consoleMsgs.push({ type: msg.type(), text: msg.text() });
    };
    const pageErrorHandler = (err) => {
      pageErrors.push(err.message || String(err));
    };

    page.on('console', consoleHandler);
    page.on('pageerror', pageErrorHandler);

    let res = null;
    try {
      res = await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
    } catch (err) {
      // navigation failed
    }

    const status = res ? res.status() : null;

    // collect links
    let links = [];
    try {
      const hrefs = await page.$$eval('a[href]', (els) => els.map((a) => a.getAttribute('href')));
      links = hrefs
        .map((h) => normalizeUrl(h))
        .filter(Boolean);
    } catch (e) {
      // ignore
    }

    // enqueue links
    if (depth < maxDepth) {
      for (const l of links) {
        if (!visited.has(l)) queue.push({ url: l, depth: depth + 1 });
      }
    }

    report.push({ url, status, console: consoleMsgs, pageErrors, links: links.slice(0, 20) });

    page.off('console', consoleHandler);
    page.off('pageerror', pageErrorHandler);
  }

  await browser.close();
  const out = { base, visited: Array.from(visited), report };
  fs.writeFileSync('crawl_report.json', JSON.stringify(out, null, 2));
  console.log('Crawl finished. Report saved to crawl_report.json');
  process.exit(0);
})();
