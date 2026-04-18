/**
 * Fixture loader — reads YAML example files from the catalog.
 */

import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import type { ContextCase, Sequence } from "../schema/index.js";

const EXAMPLE_ROOT = new URL("../", import.meta.url).pathname;

export interface LoadedFixture {
  filePath: string;
  category: "context-case" | "sequence" | "mailbox-scenario" | "playground";
  data: ContextCase | Sequence | unknown;
}

/** Recursively find all .yaml files under a directory. */
function findYamlFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findYamlFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith(".yaml") || entry.name.endsWith(".yml"))) {
      results.push(full);
    }
  }
  return results;
}

/** Determine fixture category from its relative path. */
function categoryFromPath(filePath: string): LoadedFixture["category"] {
  const rel = path.relative(EXAMPLE_ROOT, filePath);
  if (rel.startsWith("context-cases/")) return "context-case";
  if (rel.startsWith("sequences/")) return "sequence";
  if (rel.startsWith("mailbox-scenarios/")) return "mailbox-scenario";
  if (rel.startsWith("playgrounds/")) return "playground";
  return "context-case";
}

/** Load all fixtures from the examples catalog. */
export function loadFixtures(): LoadedFixture[] {
  const fixtures: LoadedFixture[] = [];
  const dirs = ["context-cases", "sequences", "mailbox-scenarios", "playgrounds"];

  for (const dir of dirs) {
    const fullDir = path.join(EXAMPLE_ROOT, dir);
    if (!fs.existsSync(fullDir)) continue;

    for (const filePath of findYamlFiles(fullDir)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const data = yaml.load(raw) as unknown;
      fixtures.push({
        filePath,
        category: categoryFromPath(filePath),
        data,
      });
    }
  }

  return fixtures;
}

/** Load a single fixture file by relative path. */
export function loadFixture(relPath: string): unknown {
  const fullPath = path.join(EXAMPLE_ROOT, relPath);
  const raw = fs.readFileSync(fullPath, "utf-8");
  return yaml.load(raw);
}
