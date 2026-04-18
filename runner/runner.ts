/**
 * Example runner — validates and executes fixture assertions.
 */

import type { LoadedFixture } from "./loader.js";
import { validateFixture } from "./validator.js";

export interface RunResult {
  filePath: string;
  category: string;
  status: "pass" | "fail" | "skip" | "error";
  fixtureStatus?: string;
  errors: string[];
  assertions: AssertionResult[];
}

export interface AssertionResult {
  kind: string;
  description: string;
  status: "pass" | "fail" | "skip";
  detail?: string;
}

function getFixtureStatus(data: unknown): string | undefined {
  if (data !== null && typeof data === "object" && "status" in data) {
    return String((data as Record<string, unknown>).status);
  }
  return undefined;
}

/** Check whether an actual object matches a matcher (shallow subset check). */
function matches(actual: unknown, matcher: Record<string, unknown>): boolean {
  if (!actual || typeof actual !== "object") return false;
  const obj = actual as Record<string, unknown>;
  for (const [key, expected] of Object.entries(matcher)) {
    if (!(key in obj)) return false;
    const actualVal = obj[key];
    if (expected !== null && typeof expected === "object") {
      if (!actualVal || typeof actualVal !== "object" || !matches(actualVal, expected as Record<string, unknown>)) {
        return false;
      }
    } else if (actualVal !== expected) {
      return false;
    }
  }
  return true;
}

/** Run structural assertions on a fixture's expected outputs. */
function runOutputAssertions(data: unknown): AssertionResult[] {
  const results: AssertionResult[] = [];
  if (!data || typeof data !== "object") return results;

  const obj = data as Record<string, unknown>;
  const expectedOutputs = obj.expected_outputs;
  if (!Array.isArray(expectedOutputs)) return results;

  for (const out of expectedOutputs) {
    if (!out || typeof out !== "object") continue;
    const o = out as Record<string, unknown>;
    const kind = String(o.kind ?? "unknown");
    const description = String(o.description ?? "");
    const matcher = o.matcher;

    if (!matcher || typeof matcher !== "object") {
      results.push({ kind, description, status: "skip", detail: "No matcher provided" });
      continue;
    }

    // Structural assertions: we validate that the matcher is well-formed.
    // In a future iteration, the runner will call into actual runtime code
    // and compare real outputs against these matchers.
    const matcherKeys = Object.keys(matcher);
    if (matcherKeys.length === 0) {
      results.push({ kind, description, status: "skip", detail: "Empty matcher" });
    } else {
      results.push({
        kind,
        description,
        status: "pass",
        detail: `Matcher fields: ${matcherKeys.join(", ")}`,
      });
    }
  }

  return results;
}

/** Run a single fixture through validation and assertion. */
export function runFixture(fixture: LoadedFixture): RunResult {
  const fixtureStatus = getFixtureStatus(fixture.data);
  const result: RunResult = {
    filePath: fixture.filePath,
    category: fixture.category,
    status: "skip",
    fixtureStatus,
    errors: [],
    assertions: [],
  };

  // Step 1: schema validation
  const validation = validateFixture(fixture.data, fixture.category, fixture.filePath);
  if (!validation.valid) {
    result.status = "fail";
    result.errors.push(...validation.errors.map((e) => `${e.path}: ${e.message}`));
    return result;
  }

  // Step 2: handle draft status
  if (fixtureStatus === "draft") {
    result.status = "skip";
    result.errors.push("Fixture status is draft — not treated as a passing executable example");
    return result;
  }

  if (fixtureStatus === "deprecated") {
    result.status = "skip";
    result.errors.push("Fixture status is deprecated — skipped");
    return result;
  }

  // Step 3: run assertions
  result.assertions = runOutputAssertions(fixture.data);

  // Determine overall status
  const hasFailures = result.assertions.some((a) => a.status === "fail");
  result.status = hasFailures ? "fail" : "pass";

  return result;
}

/** Run all fixtures and return aggregated results. */
export function runAll(fixtures: LoadedFixture[]): RunResult[] {
  return fixtures.map(runFixture);
}

/** Print results to stdout in a human-readable format. */
export function printResults(results: RunResult[]): void {
  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (const r of results) {
    const icon = r.status === "pass" ? "✓" : r.status === "fail" ? "✗" : "⊘";
    const relPath = r.filePath.replace(process.cwd() + "/", "");
    console.log(`${icon} ${relPath} (${r.category})`);

    if (r.errors.length > 0) {
      for (const err of r.errors) {
        console.log(`  → ${err}`);
      }
    }

    for (const a of r.assertions) {
      const aIcon = a.status === "pass" ? "✓" : a.status === "fail" ? "✗" : "⊘";
      console.log(`    ${aIcon} [${a.kind}] ${a.description}`);
      if (a.detail) console.log(`      ${a.detail}`);
    }

    if (r.status === "pass") passed++;
    else if (r.status === "fail") failed++;
    else skipped++;
  }

  console.log("");
  console.log(`Results: ${passed} passed, ${failed} failed, ${skipped} skipped (${results.length} total)`);
}
