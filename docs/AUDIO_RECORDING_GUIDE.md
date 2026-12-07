# Tamil Voice Guidance & Recording Guide

Ninaivu uses an organized Tamil audio manifest (`src/constants/audioManifest.ts` and `public/audio/ta/manifest.json`) across 8 folders:

- `public/audio/ta/consent/`
- `public/audio/ta/practice/`
- `public/audio/ta/kolam/`
- `public/audio/ta/market/`
- `public/audio/ta/pongal/`
- `public/audio/ta/currency/`
- `public/audio/ta/recall/`
- `public/audio/ta/family/`

## Recording Protocol
1. Have all 25 draft Tamil scripts reviewed by the medical team and a fluent native Tamil speaker.
2. Record in a quiet room at 16 kHz / 44.1 kHz mono WAV/MP3 with warm, unhurried phrasing suitable for older adults.
3. Place files at the exact paths listed in `public/audio/ta/manifest.json`.
4. Until recordings are bundled, Ninaivu uses a clearly labelled development fallback and truthfully reports incomplete offline audio in Settings → Offline & audio readiness.
