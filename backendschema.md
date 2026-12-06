# BriefReady — Local Data / Backend Schema

**Status:** Proposed logical schema, based on PDF p. 8. **There is no backend, server database, API, account or Supabase requirement in the PDF.** This document specifies browser memory + localStorage, not SQL to deploy. If cloud sync is later requested, it requires a separately approved design, privacy model and migration.

## 1. Persistence model

- In-memory project is authoritative during a session; versioned JSON snapshots are persisted to `localStorage` on this origin. Proposed keys: `briefready:v1:project:<projectId>` and `briefready:v1:index`. The index contains IDs, titles and timestamps only; titles may still be sensitive. No content is sent to a server by the app's analysis logic.
- Write project first, then update index. This is not atomic across keys: on partial failure, display an unsaved/index warning and offer recovery; on startup reconcile by scanning only own project keys. Cross-tab writes may conflict; detect a `revision` change with the `storage` event and prompt before overwrite. This is best-effort, not transactional locking; recommend one tab per project.
- localStorage is synchronous, quota-limited, browser/origin-specific and unencrypted. Clearing site data or changing browser/device may delete or make data unavailable. Each successful write must be confirmed; on exceptions keep working in memory and offer export. Never persist a raw share URL by default.
- Date/time: ISO 8601 UTC for system timestamps only. IDs: `crypto.randomUUID()` where available, otherwise a locally generated collision-resistant fallback or fail clearly; IDs are not security tokens.

## 2. Logical relationships

```text
Project 1 ── 1 Request
Project 1 ── N AnalysisSnapshot ── N Finding ── 0..N Question
Project 1 ── 0..N ClientAnswer ── N:M Question (answer.questionIds)
Finding 0..N ── 0..N EvidenceSpan ── 1 source (Request or ClientAnswer)
Project 1 ── 1 Brief ── 0..N ChecklistItem
Project 1 ── 0..N BaselineSnapshot (optional I-3)
BaselineSnapshot 1 ── 0..N Comparison (optional I-3)
Brief 1 ── 0..N ExportEvent (optional non-content metadata)
```

The PDF sketches Request→Analysis→Finding→Question→Answer→Brief→Export. Here, repeat answers and snapshots are supported to avoid losing history; question association is many-to-many and does **not** prove resolution. This is a deliberate proposed extension to the p. 8 diagram.

## 3. Entity definitions

### Project
`{id, schemaVersion: 1, title, createdAt, updatedAt, revision, request, analyses[], answers[], brief, baselines[], comparisons[], exportEvents[]}`. `revision` is incremented when saved; IDs unique within the project. `title` is user-supplied or a neutral default, not inferred from sensitive request text unless user chooses it.

### Request
`{id, rawText, source: 'paste'|'example'|'txt', createdAt}`. Source text retained exactly as decoded; source label is user-provided input method, not verified origin. Proposed input max 50,000 UTF-16 code units.

### AnalysisSnapshot
`{id, requestId, passNo, engineVersion, createdAt, findings[], questions[], dimensionResults[]}`. `passNo` starts at 1 and increments on each applied re-analysis; snapshots are append-only as a logical contract. `dimensionResults` contains `{dimension, counted, hasConflict}` for the fixed nine dimensions; gauge is derived as number counted out of nine, never independently editable.

### Finding
`{id, dimension, topicKey, status, summary, evidence[], conflict, resolvedFromFindingId?}`. `status` is `confirmed|unclear|missing`. Confirmed must be specific, non-conflicting and have validated evidence. Unclear has evidence of vague/conflicting source text. Missing means no recognized quote and has `evidence: []`. `conflict` is true only for unclear conflicting evidence; both/all spans are retained. `resolvedFromFindingId` links a later finding to a previous snapshot's issue when a conservative rule resolves it.

### EvidenceSpan
`{sourceType: 'request'|'answer'|'comparison', sourceId, start, end, quote}`. `start/end` are zero-based, half-open JavaScript UTF-16 offsets in the referenced source string; enforce bounds and `source.rawText.slice(start,end) === quote`. Comparison evidence is for radar records only, not a base-analysis source unless explicitly included in a later request/answer. No derived or invented string may be stored as source quote. Multiple spans can support/conflict with an item.

### Question
`{id, findingId, topicKey, priority: 'P1'|'P2'|'P3', text, status: 'open'|'resolved'}`. Stored in each analysis snapshot; question IDs are snapshot-specific, and `findingId` points to a finding in the same snapshot. Status is resolved only when backed by a later confirmed, non-conflicting finding linked through `resolvedFromFindingId` (or deterministically recomputed when rendering history). Do not change past immutable snapshots; derive their current resolution display from later snapshots/links.

### ClientAnswer
`{id, rawText, questionIds[], pastedAt}`. Answers are distinct sources, never overwrite request text. Question IDs must exist in an earlier/current analysis. A pasted reply can be unlinked and remain unresolved pending manual review; link(s) identify context only. Retain all answers even if a conflict is found. Proposed cumulative answer cap is 50,000 UTF-16 units per project.

### Brief and checklist
`brief: {id, generatedMarkdown, editedMarkdown, hasUserEdits, stamp: 'DRAFT', updatedAt, checklist[]}`. `generatedMarkdown` can be regenerated from the latest analysis; `editedMarkdown` is user's current draft, always presented as user-edited if changed. Refresh requires preview and confirmation to prevent data loss. `checklist[]` items: `{id, label, state: 'confirmed'|'tbc', findingId?}`; confirmed checklist entries reference a current confirmed finding, while `tbc` may lack one. Never equate an edit with client consent.

### BaselineSnapshot / Comparison (optional I-3)
Baseline: `{id, createdAt, approvedByUser: true, entries[]}`, where entries copy selected `topicKey`, explicit value/summary and evidence at snapshot time. The user asserting a baseline is agreed is not proof of external client acceptance. Comparison: `{id, baselineId, rawText, createdAt, candidates[]}`. Each candidate has `{id, topicKey, classification: 'added'|'changed'|'conflict'|'already_agreed'|'needs_review', baselineEvidence[], comparisonEvidence[], explanation}`. Added may have no baseline quote; existing categories need whatever evidence is actually available. Rule precedence and review limitations: [trd.md](trd.md).

### ExportEvent (optional)
`{id, briefId, format: 'copy'|'markdown'|'email'|'print'|'link', createdAt}`. Metadata may be disabled entirely. Do not store full share URL or shared payload automatically. The UI must not promise deletion/revocation of URLs already shared.

## 4. Minimal example project

Illustrative only; IDs shortened for readability. The complete persisted project includes nine dimension records; this excerpt omits seven of them.

```json
{
  "id": "proj-demo", "schemaVersion": 1, "title": "Untitled project",
  "createdAt": "2026-01-01T00:00:00Z", "updatedAt": "2026-01-01T00:00:00Z", "revision": 1,
  "request": {"id": "req-demo", "rawText": "Need a website.", "source": "paste", "createdAt": "2026-01-01T00:00:00Z"},
  "analyses": [{
    "id": "analysis-1", "requestId": "req-demo", "passNo": 1, "engineVersion": "1.0.0", "createdAt": "2026-01-01T00:00:00Z",
    "findings": [
      {"id": "f1", "dimension": "primary_deliverable", "topicKey": "deliverable.website", "status": "confirmed", "summary": "Website", "evidence": [{"sourceType": "request", "sourceId": "req-demo", "start": 7, "end": 14, "quote": "website"}], "conflict": false},
      {"id": "f2", "dimension": "timeline", "topicKey": "deadline", "status": "missing", "summary": "Deadline not detected", "evidence": [], "conflict": false}
    ],
    "questions": [{"id": "q1", "findingId": "f2", "topicKey": "deadline", "priority": "P1", "text": "What is the deadline?", "status": "open"}],
    "dimensionResults": [{"dimension": "primary_deliverable", "counted": true, "hasConflict": false}, {"dimension": "timeline", "counted": false, "hasConflict": false}]
  }],
  "answers": [],
  "brief": {"id": "brief-1", "generatedMarkdown": "# DRAFT\n- Website — source: website\n- Deadline: To be confirmed", "editedMarkdown": "# DRAFT\n- Website — source: website\n- Deadline: To be confirmed", "hasUserEdits": false, "stamp": "DRAFT", "updatedAt": "2026-01-01T00:00:00Z", "checklist": [{"id": "c1", "label": "Website", "state": "confirmed", "findingId": "f1"}]},
  "baselines": [], "comparisons": [], "exportEvents": []
}
```

## 5. Validation, lifecycle and migration

1. Parse inside `try/catch`; validate schema version, types, enum values, ID uniqueness, bounded text/arrays, reference integrity and every evidence range before rendering or trusting a project. The snippet above is not a full valid persisted record because it omits seven dimension records.
2. Unknown future version: refuse automatic overwrite; offer raw file export/manual recovery. Known older versions: pure migration with backup/export option. Do not silently reset corrupt data.
3. Draft edits, answers and analyses stay until user deletes the local project or browser data. **Delete local** removes app keys for the selected project; clear-all removes only BriefReady keys/caches as described, not unrelated sites. Service-worker app-shell cache and localStorage are separate; explain offline reset consequences. Copies and shared links remain outside local control.
4. All imported and URL-decoded JSON is untrusted. Apply compressed/uncompressed limits before allocation where possible, validate as above and render as text; do not run active content or auto-import a shared brief into existing history.
5. localStorage is not multi-device synchronization or confidential storage; warn users on shared devices and suggest avoiding secrets. Never log raw requests to analytics or server logs.

## 6. Deliberately absent

No tables, REST endpoints, database migrations, authentication, server-side jobs, cloud backups, retention service, webhooks, notification integrations or Row Level Security. These would contradict the local-first/no-backend scope unless a future product decision explicitly changes it.
