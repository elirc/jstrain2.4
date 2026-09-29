# Reproduce the accepted route checks

Run from the project root:

```text
node --experimental-vm-modules --test tests/runtime-deployment-ownership.test.mjs
```

The accepted capture is `crud-b03-astra-runtime`: three named cases pass. They execute the actual POST module with explicit NextResponse, parser, Prisma, session, RBAC and platform-service adapters. The mismatch case checks the compound selector and early refusal; success checks team/policy arguments and creation payload; lock refusal checks zero creation.

The original route is preserved in [the snapshot](snapshots/app-api-deployments-route.js.before). The changed production surface is the environment selector. The loader and runtime suite are local learning aids, and the captured log plus JSON summary are included in the delivered evidence.

No native Next server, real Zod validation, authentication middleware, Prisma SQL, database foreign key, real RBAC policy, audit persistence or concurrency test ran. The existing create/audit workflow is not made atomic, and other deployment callers and GET behavior remain unchanged. A permission-denial case is discussed as an exercise but is not counted among the three accepted runtime cases. Keep those distinctions in future reports so a passing focused suite is not mistaken for full application certification.

## Astra execution evidence

The captured focused production-source suite executed 3 tests: all passed, zero failed and zero skipped. Read the [captured output](evidence/crud-b03-astra-runtime.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
