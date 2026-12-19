"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { renderDeployment } = require("../tools/configure-deploy.cjs");
test("no API: default-deny external connections, no invented endpoint", () => {
  const result = renderDeployment("");
  assert.equal(result.config, 'window.BUSINESS_OS_URL = "";\n');
  assert.match(result.headers, /connect-src 'self';/);
});
test("explicit HTTPS origin: exact CSP allowlist and matching frontend config", () => {
  const result = renderDeployment("https://admin.example.test/");
  assert.equal(result.config, 'window.BUSINESS_OS_URL = "https://admin.example.test";\n');
  assert.match(result.headers, /connect-src 'self' https:\/\/admin\.example\.test;/);
  assert.match(result.headers, /form-action 'self'/);
  assert.match(result.headers, /frame-ancestors 'none'/);
});
test("reject unsafe or ambiguous values before writing any file", () => {
  for (const url of ["http://admin.example.test", "https://u:p@admin.example.test", "https://admin.example.test/api", "https://admin.example.test/?a=b", "https://admin.example.test/#x", "https://admin.example.test; evil.test", "javascript:alert(1)"]) {
    assert.throws(() => renderDeployment(url), undefined, url);
  }
});
