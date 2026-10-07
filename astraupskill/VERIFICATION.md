# Reproduce the accepted route checks

Run from the project root:

```text
node --experimental-vm-modules --test tests/runtime-deployment-ownership.test.mjs
```

The accepted capture is `crud-b03-astra-runtime`: three named cases pass. They execute the actual POST module with explicit NextResponse, parser, Prisma, session, RBAC and platform-service adapters. The mismatch case checks the compound selector and early refusal; success checks team/policy arguments and creation payload; lock refusal checks zero creation.

The original route is preserved in [the snapshot](snapshots/app-api-deployments-route.js.before). The changed production surface is the environment selector. The loader and runtime suite are local learning aids, and the captured log plus JSON summary are included in the delivered evidence.

No native Next server, real Zod validation, authentication middleware, Prisma SQL, database foreign key, real RBAC policy, audit persistence or concurrency test ran. The existing create/audit workflow is not made atomic, and other deployment callers and GET behavior remain unchanged. A permission-denial case is discussed as an exercise but is not counted among the three accepted runtime cases. Keep those distinctions in future reports so a passing focused suite is not mistaken for full application certification.

## Astra execution evidence

The captured focused production-source suite executed 3 tests: all passed, zero failed and zero skipped. The [exact command and limits](evidence/results.json) are recorded, dated 2026-09-22. That JSON names a log file, `crud-b03-astra-runtime.log`, but the log was not committed to this repository, so `results.json` is the only stored evidence.

*Re-run, 2026-10-06 (fresh clone, Node 22.16, no `npm install`):* the command above passed 3 of 3. The snapshot differs from the current route only in the `where` object at `app/api/deployments/route.js:49-52`, which matches the change this course describes. With the permission-denial test from [05-PRACTICE](05-PRACTICE.md) item 4 added in a scratch copy, the suite passed 4 of 4.
