## Overview
Build a production-ready Next.js app that uploads, parses, translates, edits, and exports Football Manager 2026 `.ltc` language files, preserving structure and placeholders. Use Next.js 16 (App Router), Tailwind v4, TypeScript, and the `openai` SDK already present in the repo.

## Architecture
- Client UI (Next.js App Router) with Tailwind for styling and Framer Motion for light transitions.
- Server endpoints (Next.js Route Handlers) for translation to keep API keys secure and enable batching.
- Parser/Exporter utilities in `lib/` to stream large files and preserve order and comments.
- Translation engine with queue, pause/resume, retry, and rate-limiter (RPD-aware).
- Optional IndexedDB persistence for local history and resume.

## Data Model
- `ParsedLine` discriminated union: `header|key|str|comment` with source line index.
- `Entry` maps `KEY-<id>` to its corresponding `STR-1` value + metadata/comments.
- `TranslationJob` holds queue state per entry: `pending|translating|done|failed` and error.
- `SessionState` tracks progress, batches, and rate-limit counters.

## Core Modules (planned file structure)
- `lib/parser/ltcParser.ts`: streaming parse of `.ltc`; yields `ParsedLine` and builds `Entry[]` incrementally.
- `lib/export/ltcExporter.ts`: reconstructs `.ltc` preserving original order, spacing, and comments.
- `lib/translate/prompt.ts`: system & user prompts to preserve placeholders and comments.
- `lib/translate/queue.ts`: job queue with concurrency control, pause/resume, failed-line retry.
- `lib/translate/rateLimiter.ts`: RPD-aware and token budget guard.
- `app/api/translate/route.ts`: POST endpoint to translate a batch of entries via OpenAI; model configurable.
- `app/components/UploadDropzone.tsx`: file upload with streaming read; handles >1M lines.
- `app/components/ProgressCard.tsx`: progress bar, counts, pause/resume, retry failed.
- `app/components/EditableTable.tsx`: virtualized table with inline editing, search/filter, batch edit.
- `app/components/Controls.tsx`: Translate All, export, search/filter, language selector.
- `app/utils/indexedDb.ts` (optional MVP later): local persistence.

## Parsing & Export
- Parsing: Use `File.stream()` + `TextDecoder` to process chunks; detect lines; identify `LANGNAME`, `GENDERS`, `BASESTRINGS`, `KEY-<id>`, `STR-1:`, and `[COMMENT ...]` segments; map `KEY`→`STR` pairs.
- Placeholders: Keep tokens like `[%nation#1]` untouched; record them during parse to validate translated output.
- Export: Regenerate header; interleave original `KEY` lines with translated `STR-1:` lines and comments exactly as parsed; download via `Blob`.

## Translation Engine
- Prompt: Instruct the model to translate only human-readable text after `STR-1:`; do not alter placeholders (`[%... ]`) or comments; keep casing unless natural in target language.
- Batched requests: Client sends small batches (e.g., 50–200 lines) to `/api/translate` with a deterministic ID list; server returns translations aligned by ID.
- Concurrency: Limit in-flight batches (e.g., `maxConcurrent=2–4`).
- Pause/Resume: Queue supports `paused` state; UI toggles pause; maintains progress.
- Retry: Failed entries are re-enqueued with backoff.
- Rate limits: Track RPD and model-by-token limits; fallback to smaller batches when near limits.

## UI/UX
- Upload area: drag/drop + file selector; shows file stats and streaming progress.
- Translation progress card: total entries, translated count, failed count, ETA, controls.
- Editable table: large list virtualization, inline edit, search by key/value, filter by status.
- Batch edit: selection-based replace/append operations.
- Export: download translated `.ltc`; confirm summary.
- Dark mode: Tailwind dark classes; toggle in header.

## API & Config
- `OPENAI_API_KEY` (env) or `EMERGENT_LLM_KEY` alternative; model name configurable via env `TRANSLATION_MODEL`.
- `/api/translate`: input `{ entries: Array<{ id, text, placeholders, comment? }>, targetLang }`; output `{ translations: Array<{ id, text }> }`.
- Validation: ensure placeholders are present in output; reject/mark failed if missing.

## Rate-Limit Strategy
- Daily cap: stop scheduling when `RPDRemaining <= 0`; persist queue for next day (optional).
- Token-aware batching: estimate tokens per batch; adjust dynamic batch size to keep under budget.
- Exponential backoff for HTTP/API errors; jitter to avoid synchronized retries.

## Testing & Verification
- Unit tests: parser and exporter with `example_1.txt` and synthetic edge cases.
- Integration: mock OpenAI responses for queue and endpoint.
- UX: run dev server, upload sample, translate a small batch, export, diff to confirm structure.

## Milestones
1. Scaffold UI & basic upload + streaming parser; render entries table.
2. Implement exporter; verify round-trip with sample and hand-crafted cases.
3. Add `/api/translate` with prompt + placeholder validation; translate single batch.
4. Build queue with progress bar, pause/resume, retry failed; Translate All.
5. Search/filter and inline editing; batch edit.
6. Final polish: dark mode, animations, env config, error states.
7. Optional: IndexedDB local history and resume; Supabase auth/storage; rate-limit dashboard.

## Deliverables
- Running Next.js app in this repo with the above modules and components.
- Verified round-trip from upload → translate → edit → export for `example_1.txt`.
- Clear environment setup instructions and model config in `.env.local`.

If this plan looks good, I’ll start implementing the modules and UI, wiring translation with your API key and building the queue + exporter.