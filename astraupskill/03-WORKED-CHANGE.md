# Add the parent to the selector

The original selector was:

```js
where: { id: parsed.data.environmentId }
```

The revised selector is:

```js
where: {
  id: parsed.data.environmentId,
  applicationId: parsed.data.applicationId,
}
```

The relation include remains because the route needs the application's team and freeze state. Compare the [original](snapshots/app-api-deployments-route.js.before) and [current handler](../app/api/deployments/route.js). No permission branch, response status or creation-service argument is removed.

For a concrete example, submit application A with an environment owned by B. The old selector could return B's environment and continue using permissions for B while forwarding A to creation. The new selector produces no eligible environment, so the route returns 404 before role lookup and before the service is called.

With A and its own environment, the route proceeds as before: role checks, environment policy, locks, creation and 201. The focused success case checks the team id and permission-call arguments as well as the forwarded application, environment, version and actor. The lock case checks that a matching environment can still be refused before creation. This keeps the fix narrow while making its new condition observable.
