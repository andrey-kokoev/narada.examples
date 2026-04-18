/**
 * Structural validator for example fixtures.
 *
 * Performs runtime validation without full Zod — keeps examples self-contained.
 */

import type {
  ContextCase,
  ExpectedOutput,
  FixtureStatus,
  Sequence,
} from "../schema/index.js";

export interface ValidationError {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

const VALID_STATUSES: FixtureStatus[] = ["draft", "active", "deprecated"];

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function isObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}

function assertField(
  obj: Record<string, unknown>,
  field: string,
  expected: string,
  errors: ValidationError[],
  path: string
): void {
  if (!(field in obj)) {
    errors.push({ path, message: `Missing required field: ${field}` });
    return;
  }
  const value = obj[field];
  if (expected === "string" && !isString(value)) {
    errors.push({ path: `${path}.${field}`, message: `Expected string, got ${typeof value}` });
  } else if (expected === "object" && !isObject(value)) {
    errors.push({ path: `${path}.${field}`, message: `Expected object, got ${typeof value}` });
  } else if (expected === "array" && !isArray(value)) {
    errors.push({ path: `${path}.${field}`, message: `Expected array, got ${typeof value}` });
  }
}

/** Validate a ContextCase fixture. */
export function validateContextCase(data: unknown, path: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!isObject(data)) {
    return { valid: false, errors: [{ path, message: "Expected object" }] };
  }

  assertField(data, "case_id", "string", errors, path);
  assertField(data, "title", "string", errors, path);
  assertField(data, "status", "string", errors, path);
  assertField(data, "vertical", "string", errors, path);
  assertField(data, "context_input", "object", errors, path);
  assertField(data, "expected_primary_charter", "string", errors, path);
  assertField(data, "expected_outputs", "array", errors, path);

  if (isString(data.status) && !VALID_STATUSES.includes(data.status as FixtureStatus)) {
    errors.push({ path: `${path}.status`, message: `Invalid status: ${data.status}` });
  }

  if (isObject(data.context_input)) {
    assertField(data.context_input, "context_id", "string", errors, `${path}.context_input`);
    assertField(data.context_input, "scope_id", "string", errors, `${path}.context_input`);
  }

  if (isArray(data.expected_outputs)) {
    for (let i = 0; i < data.expected_outputs.length; i++) {
      const out = data.expected_outputs[i];
      const outPath = `${path}.expected_outputs[${i}]`;
      if (!isObject(out)) {
        errors.push({ path: outPath, message: "Expected output must be an object" });
        continue;
      }
      assertField(out, "kind", "string", errors, outPath);
      assertField(out, "description", "string", errors, outPath);
      assertField(out, "matcher", "object", errors, outPath);
    }
  }

  if (isArray(data.forbidden_outputs)) {
    for (let i = 0; i < data.forbidden_outputs.length; i++) {
      const out = data.forbidden_outputs[i];
      const outPath = `${path}.forbidden_outputs[${i}]`;
      if (!isObject(out)) {
        errors.push({ path: outPath, message: "Forbidden output must be an object" });
        continue;
      }
      assertField(out, "kind", "string", errors, outPath);
      assertField(out, "description", "string", errors, outPath);
    }
  }

  if (isArray(data.expected_invocations)) {
    for (let i = 0; i < data.expected_invocations.length; i++) {
      const inv = data.expected_invocations[i];
      const invPath = `${path}.expected_invocations[${i}]`;
      if (!isObject(inv)) {
        errors.push({ path: invPath, message: "Invocation must be an object" });
        continue;
      }
      assertField(inv, "charter_id", "string", errors, invPath);
      assertField(inv, "role", "string", errors, invPath);
      if (isString(inv.role) && inv.role !== "primary" && inv.role !== "secondary") {
        errors.push({ path: `${invPath}.role`, message: `Invalid role: ${inv.role}` });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/** Validate a Sequence fixture. */
export function validateSequence(data: unknown, path: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!isObject(data)) {
    return { valid: false, errors: [{ path, message: "Expected object" }] };
  }

  assertField(data, "sequence_id", "string", errors, path);
  assertField(data, "title", "string", errors, path);
  assertField(data, "status", "string", errors, path);
  assertField(data, "vertical", "string", errors, path);
  assertField(data, "base_context", "object", errors, path);
  assertField(data, "steps", "array", errors, path);

  if (isString(data.status) && !VALID_STATUSES.includes(data.status as FixtureStatus)) {
    errors.push({ path: `${path}.status`, message: `Invalid status: ${data.status}` });
  }

  if (isArray(data.steps)) {
    for (let i = 0; i < data.steps.length; i++) {
      const step = data.steps[i];
      const stepPath = `${path}.steps[${i}]`;
      if (!isObject(step)) {
        errors.push({ path: stepPath, message: "Step must be an object" });
        continue;
      }
      if (typeof step.step !== "number") {
        errors.push({ path: `${stepPath}.step`, message: "Step number must be a number" });
      }
      assertField(step, "name", "string", errors, stepPath);
      assertField(step, "context_input", "object", errors, stepPath);
      assertField(step, "expected_outputs", "array", errors, stepPath);

      if (isObject(step.context_input)) {
        assertField(step.context_input, "context_id", "string", errors, `${stepPath}.context_input`);
        assertField(step.context_input, "scope_id", "string", errors, `${stepPath}.context_input`);
      }

      if (isArray(step.expected_outputs)) {
        for (let j = 0; j < step.expected_outputs.length; j++) {
          const out = step.expected_outputs[j];
          const outPath = `${stepPath}.expected_outputs[${j}]`;
          if (!isObject(out)) {
            errors.push({ path: outPath, message: "Expected output must be an object" });
            continue;
          }
          assertField(out, "kind", "string", errors, outPath);
          assertField(out, "description", "string", errors, outPath);
          assertField(out, "matcher", "object", errors, outPath);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/** Validate any fixture based on its inferred type. */
export function validateFixture(
  data: unknown,
  category: string,
  path: string
): ValidationResult {
  if (category === "sequence") {
    return validateSequence(data, path);
  }
  if (category === "playground") {
    // Playgrounds are free-form — no structural validation
    return { valid: true, errors: [] };
  }
  // context-case and mailbox-scenario both use ContextCase shape
  return validateContextCase(data, path);
}
