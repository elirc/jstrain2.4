# Deployment creation needs a matching parent

This lesson follows the POST handler in [deployments/route.js](../app/api/deployments/route.js). A deployment request names an application and an environment. Previously, the handler looked up the environment only by its id, checked permissions against that environment's application, then passed both submitted ids to the creation service. A caller could therefore submit an inconsistent parent-child pair.

The lookup now includes `applicationId` alongside the unique environment id. A mismatch uses the existing 404 branch before team-role lookup or deployment creation. Successful matching requests retain the permission checks, environment policy and deployment lock checks.

Use the chapters as a progression: trace the request, distinguish identity from authorization, inspect the worked diff, predict test outcomes, then design stronger database evidence. The [runtime suite](../tests/runtime-deployment-ownership.test.mjs) executes the real POST function with explicit adapters and three named cases. The [original snapshot](snapshots/app-api-deployments-route.js.before) makes the missing predicate visible.

The correction is limited to this POST boundary. Other creation callers, GET behavior and transactional audit consistency are unchanged. A passing route harness is useful evidence about argument flow and side-effect order; it is not a live Prisma, Next or database test.
