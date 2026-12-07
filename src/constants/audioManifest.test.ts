import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUDIO_SCRIPT_MAP, TAMIL_AUDIO_MANIFEST } from './audioManifest';
import { MARKET_ITEMS } from './marketItems';
import { DEFAULT_CHANGE_PROBLEMS } from './currencyProblems';
import { DRAFT_FAMILY_QUESTIONS } from './familyQuestions';

function hasValidMp3Header(buf: Buffer): boolean {
  if (buf.length < 1024) return false;
  if (buf.subarray(0, 3).toString('ascii') === 'ID3') return true;
  for (let i = 0; i < Math.min(buf.length - 1, 512); i += 1) {
    if (buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0) return true;
  }
  return false;
}

describe('Tamil Audio Manifest & Bundled MP3 Integrity', () => {
  const repoRoot = process.cwd();
  const publicDir = path.join(repoRoot, 'public');

  it('has 25 scripts matching public/audio/ta/manifest.json 1:1', () => {
    const jsonRaw = fs.readFileSync(path.join(publicDir, 'audio/ta/manifest.json'), 'utf8');
    const jsonManifest = JSON.parse(jsonRaw) as {
      scripts: Array<{ key: string; path: string }>;
    };

    expect(TAMIL_AUDIO_MANIFEST).toHaveLength(25);
    expect(jsonManifest.scripts).toHaveLength(25);

    for (const item of TAMIL_AUDIO_MANIFEST) {
      const match = jsonManifest.scripts.find((s) => s.key === item.key);
      expect(match).toBeDefined();
      expect(match?.path).toBe(item.filePath);
      expect(item.filePath.endsWith('.mp3')).toBe(true);
    }
  });

  it('verifies every manifest MP3 file exists on disk with valid MPEG audio bytes', () => {
    for (const item of TAMIL_AUDIO_MANIFEST) {
      const fullPath = path.join(publicDir, item.filePath);
      expect(fs.existsSync(fullPath), `Missing file: ${item.filePath}`).toBe(true);
      const buf = fs.readFileSync(fullPath);
      expect(hasValidMp3Header(buf), `Invalid MP3 bytes: ${item.filePath}`).toBe(true);
    }
  });

  it('associates every assessment task (market, currency, family, consent, kolam, pongal, recall) with valid audio keys', () => {
    expect(AUDIO_SCRIPT_MAP.consent_intro).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.practice_join_dots).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.practice_touch_mango).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.kolam_copy_instruction).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.market_list_intro).toBeDefined();
    for (const item of MARKET_ITEMS) {
      expect(AUDIO_SCRIPT_MAP[item.audioKey]).toBeDefined();
    }
    expect(AUDIO_SCRIPT_MAP.pongal_picture_talk).toBeDefined();
    for (const prob of DEFAULT_CHANGE_PROBLEMS) {
      expect(AUDIO_SCRIPT_MAP[prob.audioKey]).toBeDefined();
    }
    expect(AUDIO_SCRIPT_MAP.delayed_market_recall).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.delayed_market_cue).toBeDefined();
    expect(AUDIO_SCRIPT_MAP.kolam_recall_instruction).toBeDefined();
    for (const fq of DRAFT_FAMILY_QUESTIONS) {
      expect(AUDIO_SCRIPT_MAP[fq.audioKey]).toBeDefined();
    }
  });
});
