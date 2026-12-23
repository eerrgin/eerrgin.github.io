#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const workflowDir = join(root, ".github", "workflows");
const workflows = readdirSync(workflowDir).filter((name) => /\.ya?ml$/i.test(name));
const errors = [];

for (const name of workflows) {
  const file = join(workflowDir, name);
  const source = readFileSync(file, "utf8");
  const fail = (message) => errors.push(`${name}: ${message}`);

  if (!/^permissions\s*:/m.test(source)) {
    fail("workflow must declare explicit least-privilege permissions");
  }
  if (/^permissions\s*:\s*write-all\s*$/m.test(source)) {
    fail("write-all permissions are forbidden");
  }
  if (/^\s*pull_request_target\s*:/m.test(source)) {
    fail("pull_request_target requires a separate security review");
  }

  for (const match of source.matchAll(/^\s*uses:\s*([^\s#]+)(?:\s+#.*)?\s*$/gm)) {
    const reference = match[1];
    if (reference.startsWith("./") || reference.startsWith("docker://")) continue;
    const separator = reference.lastIndexOf("@");
    if (separator < 1) {
      fail(`action is not pinned to an immutable commit: ${reference}`);
      continue;
    }
    const revision = reference.slice(separator + 1);
    if (!/^[a-f0-9]{40}$/i.test(revision)) {
      fail(`action reference must use a full 40-character commit SHA: ${reference}`);
    }
  }
}

if (errors.length) {
  console.error("Workflow security checks failed:\n" + errors.map((item) => " - " + item).join("\n"));
  process.exit(1);
}
console.log(`Workflow security checks passed for ${workflows.length} workflow files.`);
