---
source: blearning/tech/software-development/devops/07-databases/_index.md
---
How a database works inside, and how to keep one healthy. The first pages are about every database: [[internals|how databases work]], [[replication|replication and scaling]], [[operations|operating a database]] (backups, migrations, upgrades) and [[health|database health]] (the questions to ask of any data system).

Then there is one page per database. Its Intro section has the concepts, and its Advanced section has what to watch, the common incidents and alert rules.

| Database | Kind | Use it for |
|---|---|---|
| [[postgres|PostgreSQL]] | Relational | The default. Transactions, joins, data that must be correct. The main example of this chapter |
| [[elasticsearch|Elasticsearch]] | Search engine | Full-text search, logs, aggregations over many documents |
| [[redis|Redis]] | In-memory key-value | Caches, sessions, counters, rate limits |
| [[mongodb|MongoDB]] | Document | Hierarchical data whose schema changes often |
| [[clickhouse|ClickHouse]] | Columnar | Analytics over huge, append-only data |

[[kafka|Kafka]] holds data too, and is in the Services chapter.
