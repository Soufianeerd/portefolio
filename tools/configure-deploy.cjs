"use strict";
const fs = require("node:fs");
const path = require("node:path");

function renderDeployment(raw = "") {
  const value = raw.trim();
  let api = "";
  if (value) {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash ||
        /[\s;'"\\]/.test(value)) {
      throw new Error("BUSINESS_OS_URL must be an HTTPS origin without credentials, path, query or fragment");
    }
    api = url.origin;
  }
  const policy = [
    "default-src 'self'", "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:",
    "media-src 'self'", "connect-src 'self'" + (api ? " " + api : ""),
    "frame-src https://soufianeerd.github.io", "frame-ancestors 'none'",
    "base-uri 'self'", "form-action 'self'"
  ].join("; ");
  return {
    config: "window.BUSINESS_OS_URL = " + JSON.stringify(api) + ";\n",
    headers: "/*\n  Content-Security-Policy: " + policy + "\n"
  };
}
if (require.main === module) {
  const raw = process.env.NEXT_PUBLIC_BUSINESS_OS_URL ||
    process.env.VITE_BUSINESS_OS_URL || process.env.PUBLIC_BUSINESS_OS_URL ||
    process.env.BUSINESS_OS_URL || "";
  const result = renderDeployment(raw);
  const root = path.resolve(__dirname, "..");
  fs.writeFileSync(path.join(root, "config.js"), result.config);
  fs.writeFileSync(path.join(root, "_headers"), result.headers);
}
module.exports = { renderDeployment };
