/**
 * Mailbox-specific specialization of ContextCase.
 *
 * This is a subtype — it extends the base ContextCase with mail-vertical
 * fields. It is NOT the universal base example type.
 */

import type {
  ContextCase,
  ContextInput,
  ExpectedOutput,
} from "./context-case.js";

/** A message in a mail thread. */
export interface MailMessage {
  message_id: string;
  from: string;
  body: string;
  timestamp: string;
  synthetic?: boolean;
}

/** Mailbox charter bindings for a thread. */
export interface MailboxBinding {
  primary_charter: string;
  secondary_charters?: string[];
}

/** Mailbox-specific context input — extends ContextInput. */
export interface MailboxContextInput extends ContextInput {
  /** Thread identifier within the mailbox scope. */
  thread_key: string;

  /** Message subject line. */
  subject: string;

  /** Messages in the thread, ordered by timestamp. */
  messages: MailMessage[];

  /** Charter bindings for this mailbox thread. */
  mailbox_bindings?: MailboxBinding;
}

/** An expected outbound proposal. */
export interface OutboundProposal {
  outbound_id: string;
  action_type: string;
  target: string;
  status: string;
}

/** An expected obligation extracted from the context. */
export interface ExpectedObligation {
  obligation_id: string;
  kind: string;
  deadline?: string;
  source_message?: string;
  depends_on?: string;
}

/** Mailbox-specialized context case. */
export interface MailboxCase extends ContextCase {
  vertical: "mailbox";
  context_input: MailboxContextInput;

  /** Expected outbound proposals (may be null/empty). */
  expected_outbound?: OutboundProposal[] | null;

  /** Expected obligations extracted (may be null/empty). */
  expected_obligations?: ExpectedObligation[] | null;
}

/** Type guard: narrow a ContextCase to MailboxCase. */
export function isMailboxCase(c: ContextCase): c is MailboxCase {
  return c.vertical === "mailbox" && "messages" in c.context_input;
}

/** Mail-specific assertion kinds. */
export type MailAssertionKind =
  | "support-classification"
  | "obligation-classification"
  | "escalation-flag"
  | "outbound-reply-proposal"
  | "mailbox-mutation-proposal";

/** Build a mail-specific expected output. */
export function mailExpectedOutput(
  kind: MailAssertionKind,
  description: string,
  matcher: Record<string, unknown>
): ExpectedOutput {
  return { kind: kind as ExpectedOutput["kind"], description, matcher };
}
