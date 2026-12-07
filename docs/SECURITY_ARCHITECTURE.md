# Ninaivu Security & Local Encryption Architecture

- **Storage:** IndexedDB via Dexie.js (`NinaivuLocalDB`). No cloud uploads, no external analytics, no participant names collected.
- **Encryption:** AES-256-GCM via Web Crypto API (`src/security/crypto.ts`), generating a fresh 96-bit random IV for every encryption operation.
- **Key Wrapping Design (`src/security/keyDerivation.ts`):**
  - Each worker gets a randomly generated 256-bit Data Encryption Key (DEK).
  - The DEK is wrapped with a Key Encryption Key (KEK) derived via PBKDF2-SHA256 (`150,000` iterations) combining Worker ID, 4-digit PIN, and a 256-bit per-device installation secret.
- **Documented Limitations:**
  - A 4-digit PIN (`10,000` possibilities) provides limited protection against offline brute-force guessing if an attacker obtains root/OS-level access to an unlocked device's origin storage.
  - This hackathon MVP is **not** certified for production healthcare regulatory compliance (e.g., DISHA/HIPAA) without OS hardware keystore backing and clinical security audit.
- **Data Separation:** Raw kolam strokes are encrypted separately from extracted behavioural features (`src/db/kolamRepo.ts`), demo mode records (`isDemo: true`) are strictly isolated from real clinical records, and raw speech audio is stored only when both participant audio consent and worker retention policy are enabled.
