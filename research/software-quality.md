# Research notes: software-quality

Domain: software. File: data/entries/software-quality.json (46 entries).

## Scope

Correctness and quality attributes, engineering constraints, testing, and operational reliability vocabulary for prompting coding agents. Excludes process/planning, security, performance, data, API, distributed-systems, and website terms owned by other files.

## Contested evidence noted in entries

- Test-driven development: meta-analyses (Rafique and Misic 2013; Bissi et al. 2016; Makinen and Munch 2014) suggest fewer defects and more maintainable code, but an industry experiment (Tosun et al. 2017) found effects depend on task characteristics; a later study (Fucci et al. 2017) linked gains more to small uniform steps than test-first ordering. The `why` field records both.
- Test coverage: high coverage is a weak proxy for quality; the unit-testing article notes coverage limits and false security. Not included as its own entry, but referenced in boundary/edge-case discussions.
- Atomicity and fail-closed: sources are database and fail-safe references; applicability to application code is analogical, not automatic.

## Sources used (verified)

- Idempotence: https://en.wikipedia.org/wiki/Idempotence
- Deterministic algorithm: https://en.wikipedia.org/wiki/Deterministic_algorithm
- Pure function: https://en.wikipedia.org/wiki/Pure_function
- Side effect (computer science): https://en.wikipedia.org/wiki/Side_effect_(computer_science)
- Immutable object: https://en.wikipedia.org/wiki/Immutable_object
- Stateless protocol: https://en.wikipedia.org/wiki/Stateless_protocol
- Atomicity (database systems): https://en.wikipedia.org/wiki/Atomicity_(database_systems)
- Fail-fast system: https://en.wikipedia.org/wiki/Fail-fast_system
- Fail-safe: https://en.wikipedia.org/wiki/Fail-safe
- Defensive programming: https://en.wikipedia.org/wiki/Defensive_programming
- Data validation: https://en.wikipedia.org/wiki/Data_validation
- Edge case: https://en.wikipedia.org/wiki/Edge_case
- Happy path: https://en.wikipedia.org/wiki/Happy_path
- Boundary-value analysis: https://en.wikipedia.org/wiki/Boundary-value_analysis
- Off-by-one error: https://en.wikipedia.org/wiki/Off-by-one_error
- Void safety: https://en.wikipedia.org/wiki/Void_safety
- Type safety: https://en.wikipedia.org/wiki/Type_safety
- Backward compatibility: https://en.wikipedia.org/wiki/Backward_compatibility
- Fault tolerance (graceful degradation): https://en.wikipedia.org/wiki/Fault_tolerance
- SOLID: https://en.wikipedia.org/wiki/SOLID
- Don't repeat yourself: https://en.wikipedia.org/wiki/Don%27t_repeat_yourself
- KISS principle: https://en.wikipedia.org/wiki/KISS_principle
- You aren't gonna need it: https://en.wikipedia.org/wiki/You_aren%27t_gonna_need_it
- Cohesion (computer science): https://en.wikipedia.org/wiki/Cohesion_(computer_science)
- Coupling (computer programming): https://en.wikipedia.org/wiki/Coupling_(computer_programming)
- Abstraction (computer science): https://en.wikipedia.org/wiki/Abstraction_(computer_science)
- Encapsulation (computer programming): https://en.wikipedia.org/wiki/Encapsulation_(computer_programming)
- Test-driven development: https://en.wikipedia.org/wiki/Test-driven_development
- Unit testing: https://en.wikipedia.org/wiki/Unit_testing
- Integration testing: https://en.wikipedia.org/wiki/Integration_testing
- System testing: https://en.wikipedia.org/wiki/System_testing
- Regression testing: https://en.wikipedia.org/wiki/Regression_testing
- Snapshot testing: https://en.wikipedia.org/wiki/Snapshot_testing
- Golden master: https://en.wikipedia.org/wiki/Golden_master
- Property-based testing: https://en.wikipedia.org/wiki/Property-based_testing
- Fuzzing: https://en.wikipedia.org/wiki/Fuzzing
- Test pyramid: https://en.wikipedia.org/wiki/Test_pyramid
- Observability (software): https://en.wikipedia.org/wiki/Observability_(software)
- Structured logging: https://en.wikipedia.org/wiki/Structured_logging
- Distributed tracing: https://en.wikipedia.org/wiki/Distributed_tracing
- Software metric: https://en.wikipedia.org/wiki/Software_metric
- Service-level objective: https://en.wikipedia.org/wiki/Service-level_objective
- Error budget: https://en.wikipedia.org/wiki/Error_budget
- Postmortem documentation: https://en.wikipedia.org/wiki/Postmortem_documentation
- Runbook: https://en.wikipedia.org/wiki/Runbook
- Feature toggle: https://en.wikipedia.org/wiki/Feature_toggle
- Rollback (data management): https://en.wikipedia.org/wiki/Rollback_(data_management)

## Notes

- All URLs above were opened during research. No URLs were invented.
- Related slugs in the JSON refer only to slugs present in this file.
