# narada.examples

Public examples, fixtures, sequences, and playground material for Narada.

## Scope

This repo holds public-safe example material only:

- context cases
- mailbox scenarios
- sequences
- playground docs
- fixture schemas
- example runners

It should not contain:

- private operational material
- real customer/mailbox data
- mailbox-local runbooks
- secrets or live config

Those belong in private ops repos such as `narada.sonar`.

## Setup

```bash
npm install
npm run typecheck
npm run run
```
