/**
 * Schema for temporal sequence fixtures.
 *
 * A Sequence represents the same context evolving across ordered steps,
 * demonstrating state transitions and lifecycle semantics over time.
 */

import type {
  ContextCase,
  ContextInput,
  ExpectedOutput,
  FixtureStatus,
  ForbiddenOutput,
} from "./context-case.js";

/** One step in a sequence. */
export interface SequenceStep {
  /** Step ordinal (1-based). */
  step: number;

  /** Human-readable step name. */
  name: string;

  /** What triggers this step (e.g. new message, obligation deadline, system event). */
  trigger?: string;

  /** Context input at this step (may be same as prior with additions). */
  context_input: ContextInput;

  /** Expected outputs after this step. */
  expected_outputs: ExpectedOutput[];

  /** Forbidden outputs after this step. */
  forbidden_outputs?: ForbiddenOutput[];

  /** Optional step-specific knowledge. */
  knowledge_items?: Record<string, unknown>[];
}

/** A temporal sequence fixture. */
export interface Sequence {
  /** Unique sequence identifier. */
  sequence_id: string;

  /** Human-readable title. */
  title: string;

  /** Optional longer description. */
  description?: string;

  /** Fixture maturity. */
  status: FixtureStatus;

  /** Vertical tag. */
  vertical: string;

  /** Base context properties that apply across all steps. */
  base_context: Pick<ContextCase, "context_input"> & {
    expected_primary_charter: string;
  };

  /** Ordered steps. */
  steps: SequenceStep[];
}
