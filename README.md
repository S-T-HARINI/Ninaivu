# நினைவு · Ninaivu

A culturally adapted, Tamil voice-guided, literacy-independent cognitive screening Progressive Web App (PWA) for older adults (60+) in Tamil Nadu, built around traditional *sikku kolam* drawing and everyday tasks.

> **Clinical Disclaimer:** Ninaivu is a cognitive screening aid, **not** a dementia diagnostic system. Prototype scoring weights, cut-offs, and draft informant questions are **not clinically validated** and must not be used for clinical diagnosis without Institutional Ethics Committee approval and clinician validation.

## Core Screening Workflow (~12 minutes)
1. **Kolam Copy** — Visuospatial & executive planning (`3×3` sikku kolam via Pointer Events)
2. **Market List** — Immediate verbal memory (2 trials, 5 Tamil market items)
3. **Festival Picture Talk** — Language & speech pause/duration analysis (Pongal scene, 60s Web Audio VAD)
4. **Change Counting** — Calculation & everyday money handling (3 interactive Indian currency tasks)
5. **Delayed Recall** — Delayed market list recall (free + 3-choice pictorial recognition) & Kolam from memory
6. **Informant Questionnaire** — 8 draft family-reported everyday change items (0–8)

## Tech Stack
- React + TypeScript + Vite + Tailwind CSS
- `vite-plugin-pwa` (Workbox) for offline-first installable PWA
- IndexedDB via Dexie.js + Web Crypto API (`AES-256-GCM`)
- HTML5 Canvas + Pointer Events API, MediaRecorder + Web Audio API
- Recharts, jsPDF, bundled `qrcode`, Lucide React
- Vitest + React Testing Library + Playwright

## Mentor & Context
- **NAVRAS Hackathon 2026** · Non-invasive diagnostics; App-based solutions
- **Faculty Mentor:** Dr Dhanajayan G, Assistant Professor, Department of Community Medicine, ESIC Medical College and Hospital, KK Nagar, Chennai
