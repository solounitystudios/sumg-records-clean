# Release catalog reconciliation — 2026-12-14

Read-only inspection of connected sumg-studios-core: 32 published visible release records, all dated 2026-05-05; 30 without cover URL. Each has one associated song. Official Apple Music lookup identifies two Zyson albums (16 and 12 tracks respectively) plus four separate singles.

| Date | Artist | Release | Apple album ID | UPC |
|---|---|---|---|---|
| 2026-03-06 | Zyson | Calatrava Frio | 1879690554 | 821311905361 |
| 2026-03-06 | Lysandra Noir | Never In the sun | 1879404630 | 821311902650 |
| 2026-02-27 | Sorin | Sinful | 1879320637 | 821311909345 |
| 2026-02-20 | Mar Rick | Vibez dont mizz | 1879384622 | 821311918279 |
| 2025-12-12 | Zyson | Søul In The Cøld | 1856818725 | 199949362116 |
| 2025-11-10 | Zyson | Tangerine Dreams | 1853144282 | 199955599568 |

Verified Apple Music artwork URL templates resolved to 1000px covers; existing nonempty artwork retained. Exact mapping and source URLs in lib/catalog/verified-release-reconciliation.ts. No claim that the connected database represents the entire label catalog: Whitney (Apple album 6784968591, 2026-06-30) and other releases are not among these 32 records. Reconcile the full DistroKid export and complete label roster separately. Album songs shown alphabetically pending official sequence and edition/ISRC verification; no changes to existing song IDs, database rows, UPCs, rights records or production URLs. Track-level pages remain accessible. Validate artwork rendering and reconciling overlapping PR #29 before production. No storage uploads, paid services or database writes.
