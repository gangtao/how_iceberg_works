# Iceberg in six short animations: LinkedIn series (one idea per post)

Site: https://gangtao.github.io/how_iceberg_works/

## 1 · iceberg-1-layers.mp4

An Apache Iceberg table is not a folder. It is a small tree of files.

Top to bottom, five layers:
• Catalog: maps the table name to one pointer
• Metadata file: schema, partition spec, list of snapshots
• Manifest list: one per snapshot
• Manifests: the list of data files, with stats for each
• Data files: your rows, usually in Parquet

Everything above the waterline is tiny (kilobytes to megabytes). Everything below can be petabytes. Engines read the small part first, and that is where the speed and the safety come from.

Iceberg in six short animations, 1 of 6. Full animated deck (40 slides, free): https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #DataLake

## 2 · iceberg-2-readpath.mp4

How does a query find its files in Apache Iceberg? It never lists a folder.

It walks down the tree:
1. Ask the catalog for the current metadata file
2. Pick the current snapshot
3. Open its manifest list and skip manifests whose partition range cannot match
4. Open the manifests that are left and skip files by column min/max
5. Read only the data files that survive

Planning becomes a few small file reads, not a crawl over millions of objects. On object storage, where listing is slow, that is the difference between seconds and minutes.

Iceberg in six short animations, 2 of 6. Full animated deck: https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #QueryPerformance

## 3 · iceberg-3-commit.mp4

How does Apache Iceberg make a write atomic on plain object storage?

A commit is five steps, built bottom-up:
1. Write the new data files
2. Write a manifest that lists them
3. Write a new manifest list (it reuses the old manifests)
4. Write a new metadata file
5. Swap the catalog pointer

Only step 5 is visible to anyone. Before the swap, readers see the old version. After it, they see the new one. No one ever sees half a write. If two writers race, one swap wins and the other retries on top of it.

Iceberg in six short animations, 3 of 6. Full animated deck: https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #ACID

## 4 · iceberg-4-timetravel.mp4

Time travel in Apache Iceberg is almost free. Here is why.

Every commit creates a snapshot: a complete list of the files that made up the table at that moment. Old snapshots stay in the metadata until you expire them.

So "what did this table look like on Wednesday at noon?" is one line of SQL:

SELECT * FROM db.events FOR TIMESTAMP AS OF '2026-12-02 12:00:00'

The engine picks the last snapshot committed before that time and reads exactly the files it lists. Nothing is copied or restored. The same mechanism gives you rollback, tags and branches.

Iceberg in six short animations, 4 of 6. Full animated deck: https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #TimeTravel

## 5 · iceberg-5-schema.mp4

Rename a column on a petabyte table and rewrite zero files. How?

Apache Iceberg tracks every column by a numeric id, not by its name or position. The id is written into each data file.

• Rename: the id stays, only the name in the metadata changes
• Add: a new id. Old files do not have it, so it reads as null
• Drop: the id is retired and never reused, so old data cannot come back under a new column

That is why schema changes are a metadata operation, and why they are safe. In formats that match columns by name or position, a rename or a reorder can silently return the wrong data.

Iceberg in six short animations, 5 of 6. Full animated deck: https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #SchemaEvolution

## 6 · iceberg-6-hidden.mp4

The most common Hive mistake: filter on the timestamp, forget the partition column, scan the whole table.

Apache Iceberg removes the trap with hidden partitioning.

You declare the partition as a transform of a real column, for example day(ts). Iceberg computes the partition value on write and stores the relationship in metadata. Queries filter on ts only, and the engine works out which partitions to read.

Other transforms: month, hour, bucket(16, user_id), truncate(4, sku).

Because the layout lives in metadata, you can also change it later without rewriting old data.

Iceberg in six short animations, 6 of 6. Full animated deck: https://gangtao.github.io/how_iceberg_works/

#ApacheIceberg #DataEngineering #Lakehouse #BigData
