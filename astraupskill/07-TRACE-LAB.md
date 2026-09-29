# Follow the first stopping condition

Use this table with the route source open. The same requested deployment can be refused for a relationship mismatch, a policy decision or a lock. Record the first stopping condition instead of collapsing every refusal into an authorization failure.

| Case | Environment lookup | Role/policy | Lock | Creation | Result |
|---|---|---|---|---|---|
| A with B's environment | No eligible row | Skipped | Skipped | None | 404 |
| Matching allowed pair | Matching row | Allowed by adapters | Open | Once | 201 |
| Matching locked pair | Matching row | Allowed by adapters | Active | None | 423 |
| Matching denied role | Matching row | Denied | Not reached | None | 403, source-reading exercise |

The first three rows correspond to executed cases. The last is a prediction from inspected source and is deliberately labeled separately. Replace the role adapter in a future test to turn that prediction into runtime evidence.

Next, draw the creation service as three boxes: read versions, insert deployment, write audit. Mark where a later failure could leave partial state. The selector improvement happens before these boxes and does not merge them into one transaction. A senior review connects the corrected invariant to these remaining boundaries without claiming more than the change and tests establish.
