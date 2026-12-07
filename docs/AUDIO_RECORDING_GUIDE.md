# Tamil Voice Guidance & Recording Guide

Ninaivu uses a single-source-of-truth Tamil audio manifest (`src/constants/audioManifest.ts` and `public/audio/ta/manifest.json`) across 8 folders:

- `public/audio/ta/consent/`
- `public/audio/ta/practice/`
- `public/audio/ta/kolam/`
- `public/audio/ta/market/`
- `public/audio/ta/pongal/`
- `public/audio/ta/currency/`
- `public/audio/ta/recall/`
- `public/audio/ta/family/`

## Current Synthetic Voice Recordings (Prototype)
- Generated via `scripts/generate_tamil_audio.py` using `edge-tts` (`ta-IN-PallaviNeural` at `-15%` rate) as valid MP3 files (`audio/mpeg`) bundled and precached offline by Workbox.
- **Clinical Review Required:** These recordings are synthetic Tamil voice instructions and require fluent native speaker pronunciation review and medical team script approval before participant screening.

## Regenerating or Replacing with Studio Recordings
1. Have all 25 Tamil scripts reviewed by the medical team and a fluent native Tamil speaker.
2. To regenerate synthetic MP3s after script updates: `python scripts/generate_tamil_audio.py --force`
3. To replace with studio human recordings, place MP3 files at the exact paths in `public/audio/ta/manifest.json` and rebuild (`npm run build`) so Workbox precaches them.
