# Dictionary Expansion Plan — Toward 700,000 Entries

Author: Tuppers. Current verified total: **700,000 unique entries** (parts 1–362).

## Honest reality
700,000 unique English headwords with accurate Hindi meanings do not exist in any
single open dataset. Open English–Hindi sources top out around 25,000 headwords
(FreeDict eng-hin: 25,642 headwords, low-quality flag; IndoWordNet Hindi links:
~20,000 synsets). Reaching 700,000 therefore means counting, separately and
honestly: headwords + inflected forms + derived forms + phrases/collocations +
example sentences across many category dictionaries (800+ source lists), built
in verified batches. It must never be claimed complete until a deduplicated
count verifies it.

## License-safe sources only
- NGSL / NAWL (Browne, Culligan & Phillips) — CC BY-SA 4.0, 2,809 + ~957 words.
- CEFR-J (A1–B2) + Octanove Vocabulary Profile (C1–C2) — CC BY-SA 4.0, ~8,400 words.
- Wiktionary via Wiktextract/Kaikki — CC BY-SA; Hindi translations subset only.
- FreeDict eng-hin (IIIT Hyderabad Anusaaraka) — check licence/attribution per release.
- Open English WordNet — CC BY 4.0, ~160k lemmas, English definitions (Hindi must be authored).
- NOT usable as bulk data: COCA frequency data (licensed, redistribution restricted),
  Oxford dictionaries (copyrighted). Exam lists (CET/IELTS/TOEFL/GRE) and programmer
  vocabularies (JS/Python/Java) are built as original category lists, not copied.

## Architecture for scale (no lag)
- Sharded JSON parts + `data/dictionary-manifest.json`; first shard loads immediately,
  remaining shards load in idle-time chunks; prefix index for search; Map index for
  Word Book. Verified: indexed search ~0.04 ms vs ~1.95 ms full scan at 22,900 words.
- At 175k–700k entries the app must keep lazy shard loading (never load all at boot),
  cap search results, and ship data compressed in the installer.

## Batch rule
Every batch: deduplicate against all existing parts, verify exact count, zero
duplicates, zero Chinese characters, Hindi + Hinglish + English + example present.
Report the exact running total after each batch.
