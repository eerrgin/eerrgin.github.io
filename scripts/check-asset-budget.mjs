#!/usr/bin/env node
import { readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const homepagePath = join(root, "index.html");
const html = readFileSync(homepagePath, "utf8");
const KiB = 1024;

function localAssetBytes(re, kind) {
  const paths = new Set();
  for (const match of html.matchAll(re)) {
    const raw = match[1].trim().split(/[?#]/, 1)[0];
    if (!raw || /^(?:https?:|data:|blob:|\/\/)/i.test(raw)) continue;
    const path = raw.startsWith("/")
      ? join(root, raw.replace(/^\/+/, ""))
      : join(root, raw);
    paths.add(path);
  }

  let total = 0;
  for (const path of paths) {
    try {
      total += statSync(path).size;
    } catch {
      console.error(`Missing local ${kind} asset: ${path}`);
      process.exitCode = 1;
    }
  }
  return total;
}

const htmlBytes = Buffer.byteLength(html, "utf8");
const cssBytes = localAssetBytes(
  /<link\b(?=[^>]*\brel=["'][^"']*stylesheet)[^>]*\bhref=["']([^"']+)["'][^>]*>/gi,
  "CSS",
);
const jsBytes = localAssetBytes(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi, "JavaScript");

const budgets = [
  { name: "Homepage HTML", actual: htmlBytes, limit: 140 * KiB },
  { name: "Linked local CSS", actual: cssBytes, limit: 320 * KiB },
  { name: "Linked local JavaScript", actual: jsBytes, limit: 200 * KiB },
];

for (const item of budgets) {
  const status = item.actual <= item.limit ? "PASS" : "FAIL";
  console.log(
    `${status} ${item.name}: ${(item.actual / KiB).toFixed(1)} / ${(item.limit / KiB).toFixed(0)} KiB`,
  );
  if (item.actual > item.limit) process.exitCode = 1;
}

if (process.exitCode) {
  console.error("Homepage source asset budget exceeded. Optimize only after measuring and preserving the established design and behavior.");
} else {
  console.log("Homepage source asset budgets are within limits.");
}
