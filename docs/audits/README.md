# Security reviews

- [week-1-review.md](week-1-review.md): a line-by-line review of both contracts (kickoff, Instaward week 1). Findings with severity, location, a suggested fix and a suggested test.
- [week-2-review.md](week-2-review.md): the second pass over the contracts and the review of the server functions (Instaward week 2). Seven findings, all fixed, each one with its test and its commit. The six in the contracts reach testnet with the next version, contrato-11.
- [security-guides.md](security-guides.md): both contracts against the Soroban security guides, on authorization, storage and TTL, arithmetic, token calls and upgrades, with the test for each rule.
- [static-analysis.md](static-analysis.md): what Clippy and Scout found in both contracts and what was done with each alert.
- [threat-model.md](threat-model.md): STRIDE threat model, with its data-flow diagram.

The team writes these reviews. They do not replace an external audit, which is requested before opening with real money.
