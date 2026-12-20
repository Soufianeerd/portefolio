"use strict";
const { chromium, firefox, webkit } = require("playwright");
const assert = require("node:assert/strict");
const BASE = process.env.PORTFOLIO_URL || "http://127.0.0.1:8080/";
const API = "https://admin.example.test";
(async () => {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
        const page = await browser.newPage({ viewport });
        let apiCalls = 0, netlifyCalls = 0, outcome = 201, lastPayload;
        await page.route("**/config.js", route => route.fulfill({
          contentType: "application/javascript",
          body: 'window.BUSINESS_OS_URL = "' + API + '";'
        }));
        await page.route(API + "/**", async route => {
          const method = route.request().method();
          const headers = {
            "access-control-allow-origin": new URL(BASE).origin,
            "access-control-allow-methods": "POST, OPTIONS",
            "access-control-allow-headers": "content-type"
          };
          if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
          if (method !== "POST" || !route.request().url().endsWith("/api/public/leads")) return route.abort();
          apiCalls++;
          lastPayload = route.request().postDataJSON();
          return route.fulfill({ status: outcome, headers, json: outcome === 201 ? { ok: true, id: "fixture" } : { error: "Indisponible" } });
        });
        await page.route(new URL("/", BASE).href, route => {
          if (route.request().method() === "POST") {
            netlifyCalls++;
            return route.fulfill({ status: 200, body: "fixture" });
          }
          return route.continue();
        });
        async function complete(message){
          await page.locator('[data-journey-next]').click();
          await page.locator("#c-msg").fill(message);
          await page.locator('[data-journey-next]').click();
          await page.locator("#c-name").fill("Recette fictive");
          await page.locator("#c-email").fill("test@fixture.example");
        }
        const response = await page.goto(new URL("contact.html", BASE).href);
        assert(response?.ok());
        await complete("Demande de recette sans envoi réel.");
        await page.locator("form[data-lead] button[type=submit]").click();
        await page.locator('.status-msg[data-kind="ok"]').waitFor();
        assert.equal(apiCalls, 1);
        assert.equal(lastPayload.email, "test@fixture.example");
        assert.equal(netlifyCalls, 0);
        outcome = 503;
        await page.reload();
        await complete("Recette échec volontaire.");
        await page.locator("form[data-lead] button[type=submit]").click();
        await page.locator('.status-msg[data-kind="error"]').waitFor();
        assert.equal(await page.locator("#c-email").inputValue(), "test@fixture.example");
        assert.equal(apiCalls, 2);
        assert.equal(netlifyCalls, 0, "Never retry a failed API submission via Netlify");
        assert.equal(await page.locator("[data-client-space]").first().getAttribute("href"), "contact.html");
        await page.unroute("**/config.js");
        await page.route("**/config.js", route => route.fulfill({
          contentType: "application/javascript", body: 'window.BUSINESS_OS_URL = "";'
        }));
        await page.goto(new URL("contact.html", BASE).href);
        await complete("Recette fallback explicite.");
        await page.locator("form[data-lead] button[type=submit]").click();
        await page.locator('.status-msg[data-kind="ok"]').waitFor();
        assert.equal(netlifyCalls, 1);
        assert.equal(apiCalls, 2);
        console.log(engine.name(), viewport.width, "PASS (mocked network, no real lead)");
        await page.close();
      }
    } finally { await browser.close(); }
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
