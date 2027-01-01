// Recette navigateur du site public (Chromium, Firefox, WebKit ; 1440, 768, 390, 320 px).
// Aucun envoi réel : toute requête POST (CRM, Netlify Forms) est bloquée.
const { chromium, firefox, webkit } = require('playwright');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const BASE = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8080/';
const sizes = [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 740 }];
const pages = ['', 'offres.html', 'avis-clients.html', 'reparation.html', 'realisations.html', 'solutions.html', 'audit.html', 'contact.html'];

(async () => {
  await fs.mkdir('qa-results', { recursive: true });
  const results = [];
  let failed = false;
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch({ headless: true });
    for (const viewport of sizes) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('**/*', (route) => (route.request().method() === 'POST' ? route.abort() : route.continue()));
      for (const path of pages) {
        errors.length = 0;
        try {
          const response = await page.goto(new URL(path, BASE).href, { waitUntil: 'load' });
          assert(response && response.ok(), 'HTTP ' + response?.status());
          await page.locator('h1').first().waitFor({ state: 'visible' });
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2);
          assert(!overflow, 'débordement horizontal');
          if (path === '') {
            // Formulaire en étapes : choisir un besoin fait apparaître la question suivante.
            const famille = page.locator('fieldset[data-e="famille"] button').first();
            await famille.scrollIntoViewIfNeeded();
            await famille.click();
            await page.locator('fieldset[data-e="besoin"]').waitFor({ state: 'visible' });
            // Menu mobile : le bouton ouvre la navigation.
            const menu = page.locator('button.mb');
            if (await menu.isVisible()) {
              await page.evaluate(() => scrollTo(0, 0));
              await menu.click();
              assert.equal(await menu.getAttribute('aria-expanded'), 'true', 'menu mobile non ouvert');
              await page.locator('#mn').waitFor({ state: 'visible' });
            }
          }
          assert.equal(errors.length, 0, 'erreur JavaScript : ' + errors.join(' | '));
          await page.screenshot({ path: 'qa-results/' + engine.name() + '-' + viewport.width + '-' + (path.replace('.html', '') || 'accueil') + '.png' });
          results.push({ engine: engine.name(), viewport, path: path || '/', status: 'PASS' });
        } catch (e) {
          failed = true;
          results.push({ engine: engine.name(), viewport, path: path || '/', status: 'FAIL', error: String(e) });
        }
      }
      await page.close();
    }
    await browser.close();
  }
  await fs.writeFile('qa-results/responsive.json', JSON.stringify(results, null, 2));
  const ko = results.filter((r) => r.status === 'FAIL');
  console.log(results.length - ko.length + '/' + results.length + ' PASS');
  if (ko.length) console.log(JSON.stringify(ko, null, 2));
  if (failed) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exitCode = 1; });
