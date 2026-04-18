# Foreman Routing Sandbox

## Purpose

Interactive playground for testing how the foreman routes threads to charters under different configurations.

## How to Use

1. Define a thread with a `subject`, `body`, and optional `bindings` (primary/secondary charters).
2. Run the foreman governance facade against the thread.
3. Inspect the routing decision, charter output, and any arbitration conflicts.

## Inputs

- `context_id` — e.g. `mail:helpdesk@example.com`
- `thread_key` — unique thread identifier
- `message` — inbound message payload
- `bindings` — charter bindings for this mailbox/context

## Outputs

- `routing_decision` — classify, escalate, arbitrate, execute, defer
- `target_charter` — which charter was selected
- `proposed_actions` — actions surfaced by the charter
- `conflicts` — if arbitration was needed, what the conflicts were

## Variations to Try

- Same message, different charter bindings
- Same message, different confidence thresholds
- Conflicting secondary charters with different priority weights
- Synthetic messages (obligation triggers, system events)

## Notes

This playground is for manual exploration. For canonical behavior, see the thread-cases and sequences fixtures.
