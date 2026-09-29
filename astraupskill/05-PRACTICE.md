# Predict refusals before designing more tests

1. Submit application A with an environment owned by B. Write the exact lookup object, response status and expected counts for team lookup, policy checks and creation. Identify which existing branch produces the response.
2. Submit a matching pair, an allowed role and no lock. List the fields forwarded to `createDeployment`, including the actor id. Explain why the team id comes from the loaded relationship rather than an independent request field.
3. Keep the pair valid but enable `deployLocked`. Predict whether permissions are consulted and whether creation occurs. Then consider application-level `deployFrozen` as a source-reading extension.
4. Propose a real database test with two applications and two environments. Define setup, the mismatched request and the persisted-row assertion. Explain what this would add beyond a mocked selector.
5. Consider a deployment created successfully followed by a failed audit write. Read the service and describe the partial state; do not assume the route's lookup guard makes that workflow atomic.

Grade your predictions before reading the next chapter. Each answer should name the owning layer and an observable effect. Avoid vague claims such as secure or transaction-safe when the actual evidence concerns a specific selector and three route branches.
