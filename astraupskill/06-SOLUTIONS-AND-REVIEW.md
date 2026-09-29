# Answers and a reviewer rubric

The mismatched selector contains the environment id and application A's id. No row satisfies both, so the existing environment-not-found branch returns 404. Team lookup, policy calls and creation remain zero. This is relationship validation before authorization, not a replacement for authorization.

A matching request reaches the team-role and deploy-policy checks. Creation receives parsed application and environment ids, optional version or commit fields, and `actorUserId` from the actor. The team id is taken from the loaded environment's application. A matching locked environment still reaches permission checks, then returns 423 before creation.

For the database extension, seed A and B, place one environment under each, submit A with B's environment and assert both the response and zero new deployment rows. The real database adds evidence about selector interpretation and persistence, which the current fixture cannot provide. For audit failure, the service's separate create and audit calls can leave a created deployment when the later call fails; no transaction was added here.

Award two points each for the compound selector, guard order, creation arguments, negative write assertions and evidence limits. Reject a review that removes the relation include or bypasses existing role checks. Also reject a claim that these three cases exercised permission denials or all creation callers; they did not.
