# Make the fixture respect the selector

The [test](../tests/runtime-deployment-ownership.test.mjs) loads the actual route through a local VM loader. Explicit adapters stand in for NextResponse, Zod, Prisma, session lookup, RBAC and the platform service. The environment adapter evaluates both selector fields against its fixture row rather than blindly returning a row regardless of `where`.

Three cases run. The mismatch case provides a real fixture environment from application B but submits A, then checks 404, the compound predicate, no team or policy calls, and no creation. The matching case checks 201, exactly one creation, actor and identifier forwarding, version preservation and the actual arguments sent to the role-policy adapters. The lock case checks 423 with no creation after a matching lookup.

When debugging, inspect the predicate before the final status. A fixture that always returns null can mask the relationship rule unless the predicate is also asserted. A fixture that always returns a row can violate its own database contract and produce misleading failures.

Run `node --experimental-vm-modules --test tests/runtime-deployment-ownership.test.mjs`. The suite proves route control flow and adapter calls; it does not execute real RBAC decisions, Zod behavior, Prisma SQL, authentication middleware or concurrent writes. Permission-denial branches remain source-reviewed rather than executed by these three cases.
