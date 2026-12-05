# Slide plan (40 slides, 10 sections)

One concept per slide, each an animated diagram with few words. English first, with the 中文/EN switch like the harness deck. Numbers marked "illustrative" are examples, not benchmarks.

## 0 · Cover

- How Apache Iceberg Works: the Iceberg mark, engines (Spark, Trino, Flink, Snowflake) connecting to one table.

## 1 · Why Iceberg (4)

- From warehouse to data lake: open files in cheap object storage, any engine. But files alone are not a table.
- The problem: a Hive table is just folders. Listing is slow on object storage, a reader can see half a write, users must know the folder layout.
- What breaks in daily work: renaming columns, changing partitioning, concurrent writers, undoing a bad load, deleting rows.
- What Iceberg sets out to fix: each problem mapped to its fix and the section that explains it.

## 1b · Basics (2)

- The idea: track files, not folders. One open spec, many engines, data stays in your storage.
- The five layers at a glance: catalog → metadata file → manifest list → manifests → data files.

## 2 · Anatomy, one layer per slide (5)

- Catalog: table name → pointer to the current metadata file; its one job is an atomic swap (REST, Hive Metastore, Glue, JDBC).
- Metadata file: schema with column ids, partition spec, snapshots, current snapshot. Never edited; each commit writes v(n+1).
- Manifest list: one per snapshot; each row summarizes a manifest's partition range and file counts.
- Manifest: data files with partition value, row count, per-column min/max; entries marked added / existing / deleted.
- Data files: immutable Parquet (row groups, column chunks); changes add files, never edit them.
- Why three formats: JSON for the small metadata file, Avro (rows) for manifests, Parquet (columns) for data; the cost on wide tables and what v4 changes.

## 3 · Reading a table (3)

- The read path, step by step: catalog → metadata → current snapshot → manifest list → manifests → files. Zero folder listings.
- Pruning 1: skip whole manifests from partition ranges in the manifest list.
- Pruning 2: skip data files from column min/max; a funnel from all files to the few that are read (illustrative numbers).

## 4 · Writing and commits (4)

- A commit in five steps: write data files → manifest → manifest list → new metadata file → swap the catalog pointer.
- Optimistic concurrency: two writers start from v3; one wins the swap, the other's compare-and-swap fails, it checks for conflicts and retries on v4.
- Snapshot isolation: a long query keeps reading snapshot 3 while snapshots 4 and 5 are committed.
- Why commits are cheap: a new snapshot reuses old manifests and writes only what changed.

## 5 · Snapshots and time travel (4)

- Snapshot timeline: append, append, overwrite, delete; each is a full table version.
- Time travel: `VERSION AS OF` / `TIMESTAMP AS OF` reads an older manifest list.
- Rollback, branches and tags: move the current pointer back; a branch for staging writes (write-audit-publish), a tag to keep a version.
- Expire snapshots: old versions and unreferenced files are removed; the time-travel window shrinks.

## 6 · Evolution without rewrites (3)

- Schema evolution: columns are tracked by id, so rename, add, drop and reorder change metadata only; 0 data files rewritten.
- Hidden partitioning: partition by `day(ts)`, `bucket(16, id)`, `truncate`; queries filter on `ts` and Iceberg finds the partitions.
- Partition evolution: old data keeps spec 0 (month), new data uses spec 1 (day); one query plans across both.

## 7 · Updates and deletes (4)

- Copy-on-write: delete 1 row → rewrite the whole file. Fast reads, slower writes.
- Merge-on-read: write a small delete file; readers merge. Position deletes vs equality deletes.
- Deletion vectors (format v3): one bitmap per data file, stored in a Puffin file.
- Choosing: a simple chart of write cost vs read cost for the three.

## 8 · Iceberg and streaming: the streamhouse (5)

- Two views of the same data: a stream (Kafka topic, ordered events, milliseconds) and a table (Iceberg, full history, SQL). The question is how to connect them.
- Streaming into Iceberg: Flink or Kafka Connect writes Parquet continuously and commits once per checkpoint, so each checkpoint becomes a snapshot (exactly-once). Faster commits mean fresher data and more small files.
- Topic as a table: Confluent Tableflow turns a topic into an Iceberg table (schema from Schema Registry, published about every 5 minutes, compaction built in, any engine reads it). Redpanda, Aiven and StreamNative do the same inside the broker; Aiven's "one copy, two views" keeps a single copy for both Kafka replay and Iceberg.
- Changes and reading back: CDC upserts become merge-on-read deletes; Iceberg can itself be read as a stream, snapshot by snapshot (incremental reads).
- The streamhouse: capture, transport, transform, govern and serve the current state of the business continuously, for apps and AI agents. Confluent's five parts (Stream, Connect, Process, Govern, Query) with Iceberg as the open table layer; the vendor-neutral Streamhouse Working Group (Aiven, Confluent, Redpanda, StreamNative, Ververica, Sept 2026).

## 9 · Keeping it healthy, and recap (4)

- Compaction: many small files (often from streaming) → a few large ones, deletes merged in.
- Housekeeping: expire snapshots, remove orphan files, rewrite manifests.
- What's new and next: v3 (variant type, row lineage, default values, deletion vectors) and the v4 proposals still in design (adaptive metadata tree, single-file commits). To be checked against the spec before building.
- Recap: Iceberg = a tree of immutable metadata + one atomic pointer swap; logos; repo link.

Open questions for you: which style (A to E, or a mix), English only or 中文/EN from the start, and whether the v3/v4 slide and the "choosing" chart are worth keeping.
