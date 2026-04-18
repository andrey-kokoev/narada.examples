/**
 * Canonical fixture schema for context-level example cases.
 *
 * A ContextCase is the smallest assertable architecture exercise:
 * one context, one routing decision, one primary charter,
 * zero or more secondary charters, expected outputs.
 */

export type FixtureStatus = "draft" | "active" | "deprecated";

/** Base context input — kernel-neutral. */
export interface ContextInput {
  /** Canonical context identifier (e.g. mail:helpdesk@example.com, timer:daily-9am). */
  context_id: string;

  /** Scope identifier (e.g. mailbox address, filesystem root, timer name). */
  scope_id: string;

  /** Optional free-form state bag for vertical-specific state. */
  state?: Record<string, unknown>;
}

/** A knowledge item attached to the case. */
export interface KnowledgeItem {
  key: string;
  value: unknown;
  source?: string;
}

/** Expected charter invocation. */
export interface CharterInvocation {
  charter_id: string;
  role: "primary" | "secondary";
  expected_output?: Record<string, unknown>;
}

/** Matcher for an expected output. */
export interface OutputMatcher {
  /** Exact or partial match criteria. */
  [key: string]: unknown;
}

/** One expected output assertion. */
export interface ExpectedOutput {
  /** Output category. */
  kind: "routing" | "classification" | "fact" | "intent" | "obligation" | "action";

  /** Human-readable description of the expectation. */
  description: string;

  /** Structured matcher for the output. */
  matcher: OutputMatcher;
}

/** A forbidden output — something the case must NOT produce. */
export interface ForbiddenOutput {
  /** Output category that is forbidden. */
  kind: string;

  /** Why this output is forbidden. */
  description: string;
}

/** Canonical context case fixture. */
export interface ContextCase {
  /** Unique case identifier (kebab-case recommended). */
  case_id: string;

  /** Human-readable title. */
  title: string;

  /** Optional longer description. */
  description?: string;

  /** Fixture maturity. */
  status: FixtureStatus;

  /** Vertical tag (e.g. "mailbox", "timer", "filesystem", "webhook"). */
  vertical: string;

  /** Input context for the case. */
  context_input: ContextInput;

  /** Optional knowledge items available to charters. */
  knowledge_items?: KnowledgeItem[];

  /** Expected primary charter identifier. */
  expected_primary_charter: string;

  /** Expected charter invocations (primary + secondaries). */
  expected_invocations?: CharterInvocation[];

  /** Assertable expected outputs. */
  expected_outputs: ExpectedOutput[];

  /** Outputs that must NOT be produced. */
  forbidden_outputs?: ForbiddenOutput[];
}
