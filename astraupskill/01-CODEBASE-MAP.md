# Trace both ids to the write

The [POST route](../app/api/deployments/route.js) first loads the actor, reads JSON and validates the creation payload. It then loads an environment with its application and team. The corrected `where` object contains both submitted identifiers, so the returned environment is required to belong to the requested application.

Next, `getTeamRole` receives the actor id and the loaded application's team id. `canPerform` checks the deploy action; `canDeployToEnvironment` checks the role against the environment slug. Environment-level `deployLocked` and application-level `deployFrozen` can stop the request with 423. Only after those guards does `createDeployment` receive parsed fields and the actor id.

Read [platform-service.js](../lib/platform-service.js): it reads prior versions, creates the deployment and writes an audit entry. Those are separate operations. This patch does not add a transaction around that workflow or change version allocation.

The [dashboard](../components/platform-dashboard.jsx) already repairs invalid dependent selection when the selected application changes. That client behavior improves the normal UI path but cannot enforce a server invariant for forged or stale requests. Draw two traces, one through the browser and one calling POST directly. Both must converge on the same server-side parent-child predicate before creation is allowed.
