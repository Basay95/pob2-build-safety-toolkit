# PoB2 Build Safety Toolkit

A small set of reusable, offline helpers extracted from our independent Android build-planning experiments in December 2026. The goals are reliable transport of Path of Building 2 exports and safer handoff of calculated build summaries with explicit opt-in for the full code. This is not a game calculator, a full Android app, or an official Path of Building or Grinding Gear Games product.

## What is here
- `fixture_codec.py`: Python 3 standard-library PoB2 zlib/base64 transport helpers and structural XML comparison for **trusted, locally generated test fixtures**. It does not calculate damage, enforce a size limit on decompression, or validate arbitrary untrusted builds. It must not be used directly on untrusted inputs.
- `ai-share.ts`: TypeScript allowlisted summary helper and a 128 KiB UTF-8 payload limit. Full build code is excluded by default; inclusion must be explicitly selected. The summary still contains gameplay details and is not guaranteed anonymous. Inspect the preview before sending; this module does not send anything over the network.
- `test_fixture_codec.py` and `payload.test.mjs`: synthetic tests (not player accounts, character exports, or game assets).

## Run locally
Requires Python 3 and a Node.js release with TypeScript stripping support (verified Node 24).

```sh
python3 -m unittest -v test_fixture_codec.py
node --test payload.test.mjs
```

The original summary helper targets PoB2 0.27.0 / PoE2 1.0. Labels are in Russian. Do not treat those labels or selected metrics as evidence of support for later game versions. Contributions to safer validation, bounded decompression and cross-version fixtures would be useful.

## Provenance and status
These helpers already existed in the private PoB2 Android AI 0.2.2 source archive (December 23, 2026); the test import path was adjusted for this standalone layout and an additional artificial fixture test was authored for this review. The mobile app uses upstream Path of Building Community and pob-web; neither upstream's source, game database, imagery, APK, credentials nor signing/deployment files are included in this standalone draft. Attribution and links are in `UPSTREAM.md`. This is an early independent project maintained by Basay95 for documenting and improving the existing helpers; community adoption is not claimed. The MIT license covers this repository only. No original mobile app binary or full engine is included. Reports and improvements are welcome.
