# How Apache Iceberg Works

An animated slide deck that explains how the Apache Iceberg table format works, one idea per slide, with simple animated diagrams instead of paragraphs.

**View it online:** [gangtao.github.io/how_iceberg_works](https://gangtao.github.io/how_iceberg_works/) · [中文版](https://gangtao.github.io/how_iceberg_works/?lang=zh)

The style is an iceberg at the waterline: the small metadata (catalog, metadata file, manifest list, manifests) sits above the water, the big mass of data files below it.

Companion projects: [how_agent_works](https://github.com/gangtao/how_agent_works), [how_harness_works](https://github.com/gangtao/how_harness_works).

## Slides

40 slides in ten sections.

| Section | Slides |
|---|---|
| Why | cover, from warehouse to data lake, a table that is just folders, what breaks in daily work, what Iceberg sets out to fix |
| Basics | track files not folders, the five layers |
| Anatomy | catalog, metadata file, manifest list, manifest, data files, why three file formats |
| Reads | the read path, skipping manifests by partition, skipping files by column stats |
| Writes | a commit in five steps, two writers (optimistic concurrency), snapshot isolation, why commits are cheap |
| Time travel | snapshots, time travel queries, rollback / tags / branches, expiring snapshots |
| Evolution | schema evolution by column id, hidden partitioning, partition evolution |
| Deletes | copy-on-write, merge-on-read (position and equality deletes), deletion vectors (v3), choosing |
| Streaming | stream vs table, one commit per checkpoint, topic as a table (Tableflow and in-broker versions), CDC in and incremental reads out, the streamhouse |
| Upkeep | compaction, housekeeping, format v3 and the v4 proposals, recap |

Numbers marked "illustrative" are examples to show the mechanism, not benchmarks.

## Use

Open the [online version](https://gangtao.github.io/how_iceberg_works/), or open `index.html` in a browser. The site is served by GitHub Pages from the `main` branch, so a merge to `main` updates it (rebuild `index.html` first, see below). Keys: `←` `→` to move, `P` to pause, `R` to replay. Swipe works on phones. `Auto-play` steps through the whole deck. Deep link to a slide with `#n`, speed up with `?speed=2`. The `中文` / `EN` button switches language in place; `?lang=zh` opens the Chinese version directly.

`styles/index.html` holds the five style options the waterline style was chosen from, and [PLAN.md](PLAN.md) the slide plan.

## Build

The page is one self-contained HTML file built from `src/`:

```
python3 tools/build.py
```

- `src/deck.html` page shell and CSS
- `src/engine.js` waterline drawing helpers (scene, cards, file tiles, nodes, pills, arrows) and the animation runner
- `src/slides1.js` … `slides5.js` one `slide({id, wl, ...})` call per slide, where `wl` is the waterline height; `slides9.js` sets the running order
- `src/boot.js` navigation, `src/i18n.js` + `src/zh.json` the Chinese text (every new or changed English label needs an entry in `zh.json`)
- `src/icons.json` [Lucide](https://lucide.dev) icon paths (ISC license)
- `src/logos/` logos used only to identify each project: the Apache Iceberg mark from the [Iceberg site sources](https://github.com/apache/iceberg/tree/main/site), engine and Kafka marks from [Simple Icons](https://simpleicons.org) (CC0), Confluent from its GitHub organization avatar. They belong to their owners.

## Sources

- [Apache Iceberg table spec](https://iceberg.apache.org/spec)
- [Confluent Tableflow docs](https://docs.confluent.io/cloud/current/topics/tableflow/overview.html)
- [Streamhouse Working Group announcement](https://www.redpanda.com/press/aiven-confluent-redpanda-streamnative-and-ververica-form-streamhouse-working-group)
- [Aiven Iceberg Topics](https://aiven.io/blog/iceberg-topics-for-apache-kafka-zero-etl-zero-copy)
- [Iceberg v4 proposals (InfoQ)](https://infoq.com/news/2026/11/iceberg-v4-metadata/)

## License

MIT
