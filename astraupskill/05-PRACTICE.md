# Predict refusals before designing more tests

Every check below runs on a fresh clone with no `npm install` (Node 22.13 or newer, because the loader uses `node:module`'s `stripTypeScriptTypes`):

```text
node --experimental-vm-modules --test tests/runtime-deployment-ownership.test.mjs
```

The POST handler in `app/api/deployments/route.js` runs its guards in this order. Keep the order in front of you while predicting:

| Lines | Guard | Status |
| --- | --- | --- |
| 44–46 | Zod payload parse | 400 |
| 48–62 | `findUnique` on `{ id, applicationId }`, then not-found | 404 |
| 64–71 | `getTeamRole`, then `canPerform(role, "deploy")` | 403 |
| 73–78 | `canDeployToEnvironment(role, environment.slug)` | 403 |
| 80–88 | `deployLocked` or the application's `deployFrozen` | 423 |
| 90–95 | `createDeployment({ ...parsed.data, actorUserId })` | 201 |

1. **Goal:** submit application A with an environment owned by B. Write the exact lookup object, the response status and the expected counts for team lookup, policy checks and creation. Name the branch that produces the response.
   **Check:** compare your answer with the first test, `mismatched application and environment is rejected before creation`. It asserts the `where` object, the 404 status and zero team, policy and create calls.
2. **Goal:** submit a matching pair, an allowed role and no lock. List the fields forwarded to `createDeployment`, including the actor id. Explain why the team id comes from the loaded relationship (`environment.application.teamId`, line 66) and not from an independent request field.
   **Check:** the second test asserts `actorUserId: 'actor-1'`, `version: '1.2.3'` and the exact policy calls `[['action','OWNER','deploy'],['environment','OWNER','staging']]`.
3. **Goal:** keep the pair valid but set `deployLocked: true`. Predict whether permissions are consulted and whether creation happens. As a source-reading extension, find where application-level `deployFrozen` joins the same branch (line 80).
   **Check:** the third test asserts 423 and zero creations. Add `assert.equal(f.calls.policy.length, 2)` to that test and re-run. It passes, which confirms the lock is checked *after* both permission calls.
4. **Goal:** add the permission-denial case that the three accepted tests leave out. In the test file, change the `canPerform` stub to `return f.allow ?? true;` and add a test that sets `f.allow = false` on a matching, unlocked environment.
   **Check:** assert status 403, `f.calls.create.length === 0` and `f.calls.policy` deep-equal to `[['action', 'OWNER', 'deploy']]`, which shows the environment policy is never reached. This exact test was run against the current route on 2026-10-06 and passed, 4 of 4.
5. **Goal:** propose a real database test with two applications and two environments. Define the setup, the mismatched request and the persisted-row assertion. Explain what it adds beyond a mocked selector.
   **Check (design review, not runnable here):** your setup must count `deployment` rows before and after the request. The mock evaluates `where` in JavaScript, so it cannot prove how Prisma 6 interprets a non-unique `applicationId` inside `findUnique`.
6. **Goal:** consider a deployment created successfully followed by a failed audit write. Read `createDeployment` in `lib/platform-service.js` and describe the partial state. Do not assume that the route's lookup guard makes the workflow atomic.
   **Check:** `prisma.deployment.create` (line 42) and `writeAuditEntry` (line 57) are separate awaits with no `$transaction`. Your answer should state that a deployment row can exist without its audit entry.

Grade your predictions before reading the next chapter. Each answer should name the owning layer and an observable effect. Avoid vague claims such as "secure" or "transaction-safe" when the actual evidence concerns one selector and a few route branches.
