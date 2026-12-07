#!/usr/bin/env python3
"""
Reusable batch Tamil TTS generator for Ninaivu.

Reads scripts directly from `src/constants/audioManifest.ts` (single source of truth),
generates missing or invalid MP3 recordings using edge-tts (`ta-IN-PallaviNeural` at
-15% rate by default), validates MP3 frame headers and audio duration, skips existing
valid files, retries transient failures, and emits a final verification summary.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

import edge_tts

DEFAULT_VOICE = "ta-IN-PallaviNeural"
FALLBACK_VOICE = "ta-IN-ValluvarNeural"
DEFAULT_RATE = "-15%"
MIN_FILE_BYTES = 1024
MIN_DURATION_SEC = 0.35
MAX_RETRIES = 3

# MPEG-1 Layer III bitrate table (kbps) indexed by bitrate_index (1..14)
MPEG1_L3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
# MPEG-2/2.5 Layer III bitrate table (kbps)
MPEG2_L3_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
MPEG1_SAMPLE_RATES = [44100, 48000, 32000, 0]
MPEG2_SAMPLE_RATES = [22050, 24000, 16000, 0]
MPEG25_SAMPLE_RATES = [11025, 12000, 8000, 0]


@dataclass
class ScriptEntry:
    key: str
    category: str
    file_path: str
    tamil_script: str


def load_manifest_entries(manifest_ts_path: Path) -> list[ScriptEntry]:
    """Parses TAMIL_AUDIO_MANIFEST entries directly from src/constants/audioManifest.ts."""
    content = manifest_ts_path.read_text(encoding="utf-8")
    # Match each object inside TAMIL_AUDIO_MANIFEST
    block_pattern = re.compile(
        r"\{\s*"
        r"key:\s*'([^']+)',\s*"
        r"category:\s*'([^']+)',\s*"
        r"filePath:\s*'([^']+)',\s*"
        r"tamilScript:\s*(?:\n\s*)?'([^']+)'",
        re.MULTILINE,
    )
    entries: list[ScriptEntry] = []
    for match in block_pattern.finditer(content):
        entries.append(
            ScriptEntry(
                key=match.group(1),
                category=match.group(2),
                file_path=match.group(3),
                tamil_script=match.group(4),
            )
        )
    if not entries:
        raise RuntimeError(f"Could not parse any audio scripts from {manifest_ts_path}")
    return entries


def _skip_id3v2(data: bytes) -> int:
    if len(data) >= 10 and data[:3] == b"ID3":
        size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        return min(len(data), 10 + size)
    return 0


def inspect_mp3(path: Path) -> tuple[bool, float, int, str]:
    """
    Verifies file existence, size, valid MPEG audio frames, and computes duration.
    Returns: (is_valid, duration_seconds, byte_size, reason)
    """
    if not path.exists():
        return False, 0.0, 0, "missing"
    data = path.read_bytes()
    size = len(data)
    if size < MIN_FILE_BYTES:
        return False, 0.0, size, f"file too small ({size} bytes)"

    pos = _skip_id3v2(data)
    total_duration = 0.0
    frame_count = 0

    while pos + 4 <= len(data):
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            pos += 1
            continue

        b1, b2 = data[pos + 1], data[pos + 2]
        version_bits = (b1 >> 3) & 0x03
        layer_bits = (b1 >> 1) & 0x03
        bitrate_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        padding = (b2 >> 1) & 0x01

        if version_bits == 1 or layer_bits != 1 or bitrate_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue

        if version_bits == 3:  # MPEG-1
            bitrate = MPEG1_L3_BITRATES[bitrate_idx] * 1000
            sample_rate = MPEG1_SAMPLE_RATES[sr_idx]
            samples_per_frame = 1152
            frame_len = (144 * bitrate) // sample_rate + padding
        else:  # MPEG-2 or MPEG-2.5
            bitrate = MPEG2_L3_BITRATES[bitrate_idx] * 1000
            sample_rate = (
                MPEG2_SAMPLE_RATES[sr_idx] if version_bits == 2 else MPEG25_SAMPLE_RATES[sr_idx]
            )
            samples_per_frame = 576
            frame_len = (72 * bitrate) // sample_rate + padding

        if frame_len < 4 or pos + frame_len > len(data):
            break

        total_duration += samples_per_frame / sample_rate
        frame_count += 1
        pos += frame_len

    if frame_count < 3:
        return False, 0.0, size, "no valid MPEG Layer-3 frames found"
    if total_duration < MIN_DURATION_SEC:
        return False, total_duration, size, f"duration too short ({total_duration:.2f}s)"

    return True, total_duration, size, "ok"


async def verify_voice_available(voice: str) -> bool:
    voices = await edge_tts.list_voices()
    return any(v.get("ShortName") == voice for v in voices)


async def generate_single(
    entry: ScriptEntry,
    output_path: Path,
    voice: str,
    rate: str,
    fallback_voice: str,
) -> tuple[bool, float, int, str]:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = output_path.with_suffix(".tmp.mp3")

    last_error = "unknown"
    for attempt in range(1, MAX_RETRIES + 1):
        chosen_voice = voice if attempt < MAX_RETRIES else fallback_voice
        try:
            communicate = edge_tts.Communicate(entry.tamil_script, chosen_voice, rate=rate)
            await communicate.save(str(tmp_path))
            valid, dur, size, reason = inspect_mp3(tmp_path)
            if valid:
                tmp_path.replace(output_path)
                return True, dur, size, f"generated ({chosen_voice})"
            last_error = reason
        except Exception as exc:  # noqa: BLE001
            last_error = str(exc)
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        await asyncio.sleep(0.8 * attempt)

    return False, 0.0, 0, last_error


async def run_batch(args: argparse.Namespace) -> int:
    repo_root = Path(__file__).resolve().parent.parent
    manifest_ts = repo_root / "src" / "constants" / "audioManifest.ts"
    public_dir = repo_root / "public"
    entries = load_manifest_entries(manifest_ts)

    print(f"Loaded {len(entries)} scripts from {manifest_ts.relative_to(repo_root)}")
    selected_voice = args.voice
    if not await verify_voice_available(selected_voice):
        print(f"Warning: {selected_voice} not found, falling back to {FALLBACK_VOICE}")
        selected_voice = FALLBACK_VOICE
    else:
        print(f"Verified Tamil voice available: {selected_voice} (rate {args.rate})")

    total = len(entries)
    generated = 0
    skipped = 0
    failed: list[dict[str, str]] = []
    report_items: list[dict[str, object]] = []

    for idx, entry in enumerate(entries, start=1):
        target = public_dir / entry.file_path
        if not args.force:
            valid, dur, size, _ = inspect_mp3(target)
            if valid:
                skipped += 1
                print(f"[{idx}/{total}] SKIP (valid) {entry.file_path} ({dur:.2f}s, {size} B)")
                report_items.append(
                    {
                        "key": entry.key,
                        "filePath": entry.file_path,
                        "durationSec": round(dur, 2),
                        "bytes": size,
                        "status": "skipped_existing",
                    }
                )
                continue

        ok, dur, size, note = await generate_single(
            entry=entry,
            output_path=target,
            voice=selected_voice,
            rate=args.rate,
            fallback_voice=FALLBACK_VOICE,
        )
        if ok:
            generated += 1
            print(f"[{idx}/{total}] OK   {entry.file_path} ({dur:.2f}s, {size} B) [{note}]")
            report_items.append(
                {
                    "key": entry.key,
                    "filePath": entry.file_path,
                    "durationSec": round(dur, 2),
                    "bytes": size,
                    "status": "generated",
                }
            )
        else:
            print(f"[{idx}/{total}] FAIL {entry.file_path} -> {note}", file=sys.stderr)
            failed.append({"key": entry.key, "filePath": entry.file_path, "error": note})

    total_bytes = sum(int(i["bytes"]) for i in report_items)
    summary = {
        "voice": selected_voice,
        "rate": args.rate,
        "totalScripts": total,
        "generatedCount": generated,
        "skippedCount": skipped,
        "failedCount": len(failed),
        "totalBytes": total_bytes,
        "failed": failed,
        "items": report_items,
    }
    print(
        f"\nSummary: {generated} generated, {skipped} skipped, {len(failed)} failed "
        f"(total size: {total_bytes / 1024:.1f} KiB)."
    )
    if args.report_json:
        Path(args.report_json).write_text(json.dumps(summary, indent=2), encoding="utf-8")

    return 1 if failed else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Tamil MP3 audio prompts via edge-tts")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help="Primary edge-tts Tamil voice")
    parser.add_argument("--rate", default=DEFAULT_RATE, help="Speech rate offset, e.g. -15%%")
    parser.add_argument("--force", action="store_true", help="Regenerate even if valid MP3 exists")
    parser.add_argument("--report-json", default="", help="Optional path to save JSON report")
    args = parser.parse_args()
    return asyncio.run(run_batch(args))


if __name__ == "__main__":
    raise SystemExit(main())
