# Research — software-systems

Domain: software. File: `data/entries/software-systems.json`. Entries: 45.

## Scope

Security, performance, data, APIs, concurrency/distributed systems, and language idioms. Excludes words owned by other domains/agents (idempotent, deterministic, testing, SOLID, observability, SLO, feature flags, CI/CD, spec, ADR, refactor, Core Web Vitals, WCAG, hero, transactional).

## Sources used (verified)

Security:
- OWASP Top 10 project page — https://owasp.org/www-project-top-ten/
- OWASP SQL Injection — https://owasp.org/www-community/attacks/SQL_Injection
- OWASP XSS — https://owasp.org/www-community/attacks/xss/
- OWASP CSRF — https://owasp.org/www-community/attacks/csrf
- OWASP Secrets Management Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- OWASP Password Storage Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Threat Modeling — https://owasp.org/www-community/Threat_Modeling
- OWASP Server-Side Request Forgery Prevention Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP Query Parameterization Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html
- NIST Glossary — least privilege — https://csrc.nist.gov/glossary/term/least_privilege
- NIST Glossary — defense in depth — https://csrc.nist.gov/glossary/term/defense_in_depth
- NIST SP 800-207 — Zero Trust Architecture — https://doi.org/10.6028/NIST.SP.800-207
- NIST RBAC project — https://csrc.nist.gov/projects/role-based-access-control
- OWASP Authorization Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Logging Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Cloudflare — What is rate limiting? — https://www.cloudflare.com/learning/bots/what-is-rate-limiting/

Performance:
- Wikipedia — Big O notation — https://en.wikipedia.org/wiki/Big_O_notation
- Brendan Gregg — Profiling — https://www.brendangregg.com/profiling.html
- Brendan Gregg — Flame Graphs — https://www.brendangregg.com/flamegraphs.html
- Google SRE Book — Service Level Objectives — https://sre.google/sre-book/service-level-objectives/
- AWS — Caching — https://aws.amazon.com/caching/
- Wikipedia — Memoization — https://en.wikipedia.org/wiki/Memoization
- Martin Fowler — Batch Processing — https://martinfowler.com/bliki/BatchProcessing.html
- PlanetScale — N+1 query problem — https://planetscale.com/blog/what-is-n-plus-1-query-problem
- PostgreSQL Docs — Indexes — https://www.postgresql.org/docs/current/indexes.html
- PostgreSQL Docs — Using EXPLAIN — https://www.postgresql.org/docs/current/using-explain.html
- MDN — Memory management — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management
- Reactive Streams — Specification — https://www.reactive-streams.org/
- PostgreSQL Wiki — Number of database connections — https://wiki.postgresql.org/wiki/Number_Of_Database_Connections
- AWS — Exponential backoff and jitter — https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/

Data:
- Martin Fowler — Data Model (bliki) — https://martinfowler.com/bliki/DataModel.html
- Martin Fowler — Evolutionary Database Design — https://martinfowler.com/articles/evodb.html
- Wikipedia — Database normalization — https://en.wikipedia.org/wiki/Database_normalization
- Wikipedia — ACID — https://en.wikipedia.org/wiki/ACID
- Wikipedia — Optimistic concurrency control — https://en.wikipedia.org/wiki/Optimistic_concurrency_control

APIs:
- Roy Fielding — REST dissertation chapter 5 — https://www.ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm
- GraphQL — Learn — https://graphql.org/learn/
- gRPC — What is gRPC? — https://grpc.io/docs/what-is-grpc/
- OpenAPI Initiative — https://www.openapis.org/
- OWASP Webhook Security Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
- Microsoft — API versioning — https://learn.microsoft.com/en-us/azure/api-management/api-management-versions
- JSON Schema — https://json-schema.org/

Distributed / concurrency:
- Gilbert & Lynch — CAP theorem paper — https://doi.org/10.1145/564585.564601
- Werner Vogels — Eventually Consistent — https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- MongoDB — Sharding — https://www.mongodb.com/docs/manual/sharding/
- PostgreSQL Docs — High Availability — https://www.postgresql.org/docs/current/high-availability.html
- Wikipedia — Race condition — https://en.wikipedia.org/wiki/Race_condition
- Wikipedia — Deadlock — https://en.wikipedia.org/wiki/Deadlock
- Wikipedia — Mutual exclusion — https://en.wikipedia.org/wiki/Mutual_exclusion
- Martin Fowler — CircuitBreaker — https://martinfowler.com/bliki/CircuitBreaker.html
- AWS — What is a message queue? — https://aws.amazon.com/message-queue/
- Google Cloud — Pub/Sub overview — https://cloud.google.com/pubsub/docs/overview
- AWS — What is event-driven architecture? — https://aws.amazon.com/event-driven-architecture/
- Martin Fowler — Microservices — https://martinfowler.com/articles/microservices.html
- Shopify Engineering — Modular monolith — https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity
- AWS — What is load balancing? — https://aws.amazon.com/what-is/load-balancing/

Language idioms:
- Wikipedia — Programming idiom — https://en.wikipedia.org/wiki/Programming_idiom
- PEP 20 — The Zen of Python — https://peps.python.org/pep-0020/
- Wikipedia — Generic programming — https://en.wikipedia.org/wiki/Generic_programming
- Wikipedia — Recursion (computer science) — https://en.wikipedia.org/wiki/Recursion_(computer_science)
- Martin Fowler — Dependency Injection article — https://martinfowler.com/articles/injection.html
- Wikipedia — Interface (computing) — https://en.wikipedia.org/wiki/Interface_(computing)

## Caveats

- CAP theorem is a simplification; real systems make nuanced trade-offs (latency, tunable consistency; PACELC). Entries note this.
- Microservices are not a default; modular monolith is often preferable until independent scaling/team autonomy demands splitting.
- Eventual consistency is unsuitable for money/inventory without compensation; entries call this out.
- ACID isolation levels vary; entries avoid claiming universal serializability.
- Profiling/flame graphs are vendor-neutral; specific tool recommendations are illustrative.
- SSRF prevention requires network-level controls, not just string validation; entries mention egress proxies and IP range checks.
- Password hashing parameters follow OWASP minima; tune to hardware.
- Related slugs reference only slugs within this file.
- Cross-file duplicate slug/term checks were not run (other domain files may not exist yet); integrator should run full validation.
