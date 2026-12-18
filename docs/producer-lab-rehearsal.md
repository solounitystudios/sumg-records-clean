# Producer Lab local rehearsal

Run `npm test` then `node .test-build/catalog/producer-rehearsal.test.js`.
The tests use ten artificial inventory slots with deterministic text markers.
The module has no HTTP, storage, checkout or messaging integration. It must stay
out of production handlers. It requires an in-process trusted loader and clock.
The buyer parameter is a fixture identifier, never a session credential.

The existing catalog rights and policy functions control synchronization and
distribution for both the recording and work. The exercise also checks synthetic
stem permission and contributor approval. A receipt binds the offer and reviewed
rights snapshot. A changed snapshot, wrong buyer or expired grant blocks access.
One event is allowed per item. A repeated identical event returns its receipt
without another credit. One consumption returns copied fixture bytes. A restart
discards all state.

The statement is a rehearsal of arithmetic only. It floors producer shares to
whole cents, keeps the remainder separate and never posts a payout. Never treat a
receipt as an issued license, an invoice, distributor proof or a payment.
Production requires authenticated actors, independently approved exact-version
rights and terms, durable transaction and refund handling, protected storage,
audit retention and a separate release review.
