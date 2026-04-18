#!/usr/bin/env node
/**
 * Example runner CLI entry point.
 *
 * Usage:
 *   tsx examples/runner/index.ts
 *   tsx examples/runner/index.ts --filter context-cases
 */

import { loadFixtures } from "./loader.js";
import { runAll, printResults } from "./runner.js";

function main(): void {
  const args = process.argv.slice(2);
  const filter = args.find((a) => a.startsWith("--filter="))?.split("=")[1];

  let fixtures = loadFixtures();

  if (filter) {
    fixtures = fixtures.filter((f) => f.category === filter || f.filePath.includes(`/${filter}/`));
    if (fixtures.length === 0) {
      console.error(`No fixtures matched filter: ${filter}`);
      process.exit(1);
    }
  }

  console.log(`Running ${fixtures.length} example fixture(s)...\n`);
  const results = runAll(fixtures);
  printResults(results);

  const failed = results.filter((r) => r.status === "fail").length;
  if (failed > 0) {
    process.exit(1);
  }
}

main();
