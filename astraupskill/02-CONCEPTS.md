# Existence is not relationship validity

Two valid identifiers do not necessarily form a valid pair. The environment may exist and the application may exist while the environment belongs to a different application. A database schema with separate foreign keys can enforce each reference without proving that relationship between them. The route must express the intended parent-child constraint or rely on an equivalent durable constraint.

Authorization is a separate question. Checking the actor against the environment's team does not validate an independently submitted application id. The corrected lookup binds the ids before the existing role and operational-policy checks run. It preserves the established 404 response for a missing eligible environment rather than adding a new error format.

A deployment lock is yet another condition. It can refuse an otherwise correctly scoped and authorized request. Combining all three ideas into a vague permission check makes it difficult to explain which condition failed and whether a write should have occurred.

The lookup remains a read followed by later writes. It does not prove protection against a concurrent relationship change, audit failure or repeated submission. Treat these as additional design questions requiring their own tests. The current change supplies a precise sequential invariant: the environment returned to this POST handler matches the requested application before creation is invoked.
