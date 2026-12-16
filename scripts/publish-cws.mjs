#!/usr/bin/env node
/* Uploads a package to the Chrome Web Store and submits it for review (Chrome Web Store API v2).
   Once Google approves it, it goes live automatically.
   Env: CWS_SERVICE_ACCOUNT_KEY (service account JSON), CWS_PUBLISHER_ID, CWS_EXTENSION_ID.
   Usage: node scripts/publish-cws.mjs <package.zip>        upload + submit for review
          node scripts/publish-cws.mjs --status             print the item's current status */
import { createSign } from "node:crypto";
import { readFile } from "node:fs/promises";

const { CWS_SERVICE_ACCOUNT_KEY, CWS_PUBLISHER_ID, CWS_EXTENSION_ID } = process.env;
for (const [k, v] of Object.entries({ CWS_SERVICE_ACCOUNT_KEY, CWS_PUBLISHER_ID, CWS_EXTENSION_ID })) {
  if (!v) { console.error(`Missing ${k}`); process.exit(1); }
}
const API = "https://chromewebstore.googleapis.com";
const ITEM = `publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}`;
const SCOPE = "https://www.googleapis.com/auth/chromewebstore";

const b64url = (s) => Buffer.from(s).toString("base64url");

async function accessToken() {
  const key = JSON.parse(CWS_SERVICE_ACCOUNT_KEY);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64url(JSON.stringify({
    iss: key.client_email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }))}`;
  const jwt = `${unsigned}.${createSign("RSA-SHA256").update(unsigned).sign(key.private_key, "base64url")}`;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Token request failed (${r.status}): ${JSON.stringify(j)}`);
  return j.access_token;
}

async function call(token, method, url, body, headers = {}) {
  const r = await fetch(url, { method, body, headers: { Authorization: `Bearer ${token}`, ...headers } });
  const text = await r.text();
  let j; try { j = JSON.parse(text); } catch { j = { raw: text }; }
  if (!r.ok) throw new Error(`${method} ${url} failed (${r.status}): ${text}`);
  return j;
}

const status = (token) => call(token, "GET", `${API}/v2/${ITEM}:fetchStatus`);

const arg = process.argv[2];
const token = await accessToken();
if (!arg || arg === "--status") {
  console.log(JSON.stringify(await status(token), null, 2));
  process.exit(0);
}

const zip = await readFile(arg);
console.log(`Uploading ${arg} (${zip.length} bytes)…`);
let up = await call(token, "POST", `${API}/upload/v2/${ITEM}:upload`, zip, { "Content-Type": "application/zip" });
console.log("Upload:", JSON.stringify(up));
for (let i = 0; (up.uploadState || "") === "IN_PROGRESS" && i < 30; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  up = await status(token);
  console.log("Status:", JSON.stringify(up));
}
if (up.uploadState && !["SUCCEEDED", "SUCCESS"].includes(up.uploadState) && up.uploadState !== "IN_PROGRESS") {
  throw new Error(`Upload did not succeed: ${JSON.stringify(up)}`);
}
const pub = await call(token, "POST", `${API}/v2/${ITEM}:publish`, "{}", { "Content-Type": "application/json" });
console.log("Submitted for review:", JSON.stringify(pub));
