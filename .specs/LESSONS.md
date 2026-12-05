# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - Keep a failed fetch distinguishable from an empty result so empty-state messages only show after a successful empty response
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `providers` · harmful: 0
- features: multi-tenant-signup
- evidence: src/components/bags.tsx:24 (providers)
- last seen: 2026-12-05T15:55:25Z

### L-002 - Map form errors by HTTP status first, because Fastify returns its own message for validation errors
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `forms` · harmful: 0
- features: multi-tenant-signup
- evidence: src/SignUp.tsx:37 (forms)
- last seen: 2026-12-05T15:55:25Z

### L-003 - Prove a route's auth requirement through the real route table, never through a stub route
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `routes` · harmful: 0
- features: multi-tenant-signup
- evidence: C1 (routes)
- last seen: 2026-12-05T15:55:25Z

### L-004 - Assert a timed modal or toast both before and after its stated duration
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `feedback` · harmful: 0
- features: multi-tenant-signup
- evidence: C22 (feedback)
- last seen: 2026-12-05T15:55:25Z

### L-005 - Test a control's effect through the control's gesture, not by calling the function it wires
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `sidebar` · harmful: 0
- features: multi-tenant-signup
- evidence: C27 (sidebar)
- last seen: 2026-12-05T15:55:25Z

### L-006 - Assert tenant fields are absent from query params and every HTTP method, not only POST bodies
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `providers` · harmful: 0
- features: multi-tenant-signup
- evidence: C29 (providers)
- last seen: 2026-12-05T15:55:25Z

### L-007 - Cover every case an error criterion names, one test case each
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `forms` · harmful: 0
- features: multi-tenant-signup
- evidence: C14 (forms)
- last seen: 2026-12-05T15:55:25Z

### L-008 - Route every screen's API error through the shared translation module, including login
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `lib` · harmful: 0
- features: multi-tenant-signup
- evidence: src/Auth.tsx:44 (lib)
- last seen: 2026-12-05T15:55:25Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
