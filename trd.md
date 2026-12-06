# BriefReady — Technical Requirements Document (TRD)

**Status:** Proposed design derived from `BriefReady-Round1-Updated.pdf` (not an implementation audit). PDF references use page numbers. Product requirements: [prd.md](prd.md).

## 1. Architecture and boundaries

- Static HTML5, CSS3 and vanilla JavaScript ES modules; no runtime packages, build step, backend, accounts, trackers or paid AI APIs (PDF pp. 6, 9).
- Pure deterministic analyzer callable in the browser and from Node's built-in test runner. Browser adapters handle DOM, storage, clipboard, file reading, printing, service worker and URL fragments.
- Static HTTPS hosting (e.g., Vercel) or localhost. Initial app-shell download and updates are network requests; **analysis and ordinary local use make no app-origin API calls**. Sharing requires the user to transfer a URL externally. Offline use begins only after resources were cached online. This makes the PDF's “0 server/network calls” (p. 5) precise rather than implying that hosting requires no network.
- Example layout (proposed): `index.html`, `styles/`, `src/{app,analyzer,merge,drift,render,storage,share,export}.js`, `tests/`, `manifest.webmanifest`, `sw.js`, `vercel.json`.

```text
Text / .txt / answer -> validation -> pure analyzer -> analysis snapshot
    -> safe renderer -> review / questions / draft -> copy or print
    -> conservative merge -> new snapshot (original retained)
    -> optional approved baseline + new message -> drift candidates
Browser adapters: localStorage | fragment codec | SW cache | clipboard
```

## 2. Input and data contract

- Proposed limits: request and cumulative client reply each ≤50,000 UTF-16 code units; comparison message ≤50,000. Reject oversized input with count and actionable instruction; do not silently truncate. Lower limits may be necessary after profiling. Empty input does not run analysis. File import is text-only, UTF-8 decoding with `TextDecoder` error handling; never treat filename or file contents as markup.
- Preserve source strings byte-for-byte at the JavaScript string level after decoding; do not normalize/trim stored text. Use trimmed copies only for emptiness checks. All evidence uses half-open UTF-16 ranges `[start,end)` into its own raw source, matching `source.slice(start,end) === quote`. Never calculate stored indices from normalized text without an offset map. Emoji/surrogate pairs must not be split.
- Analysis returns `{id, requestId, passNo, engineVersion, findings, questions, dimensionResults, createdAt}`. Each finding has `{id, dimension, topicKey, status, text, evidence[], conflict, resolvedFromFindingId?}`. Evidence is `{sourceType: 'request'|'answer'|'comparison', sourceId, start, end, quote}`. Missing has `evidence: []`; other statuses need validated evidence. `text` is a bounded summary, not an inferred fact.
- Questions have IDs, finding ID, priority, text and topic key. One question may be answered by multiple replies over time (an intentional extension of the PDF p. 8 diagram, which sketches 0..1 answer); each answer is separately source-addressable. See [backendschema.md](backendschema.md).

## 3. Analyzer specification

1. Validate input; segment original text conservatively into sentences/clauses while retaining UTF-16 offsets; never use arbitrary generated text as evidence.
2. Match explicit, curated patterns to topic candidates. Detect named vague terms such as “modern”, “simple”, “quickly”, “ASAP” and attach an Unclear finding and resolving question. Negation must be detected for each supported rule: “no blog” must not become “blog required”; unsupported negation → Needs review/Unclear.
3. A Confirmed candidate must have an exact, explicit and sufficiently specific quote for its claim. Specificity is topic-dependent: a quoted “website” may confirm a primary deliverable, but “modern” does not confirm a design style. Relative times such as “ASAP” or “next Friday” without a reliable dated reference do not establish a calendar date. Currency/timezone must not be assumed.
4. Emit Missing for each relevant expected dimension lacking a supported candidate; additional item-level gaps may coexist with partially filled dimensions. Never state that absence was directly quoted.
5. When sources explicitly disagree on the same single-valued topic, retain both quotes, mark conflict/Unclear and ask for a decision. Do not automatically decide which is newer or authoritative. Matching uses stable topic keys; unsupported comparison becomes Needs review, not equality.
6. Deduplicate questions by topic key and priority; order P1, P2, P3, stable within each priority. P1: core scope, timing or blocking conflict; P2: budget/ownership/other substantive choices; P3: non-blocking preferences. This is a proposed heuristic, not a factual priority specified by the PDF.
7. Validate evidence invariants before returning results. Error on internal inconsistency; render a safe error and retain input rather than emitting ungrounded facts.

### Intentional coverage limitation
An explicit but unrecognized sentence may appear Missing. Describe Missing as “not detected / to confirm”, not proof it was never stated; users inspect the original. No generic language understanding is promised by a regex/rule engine. Support English initially as a proposal; other languages can be pasted but require manual review.

## 4. Nine-dimension gauge (proposed)

The PDF specifies x/9 but does not name the nine dimensions. This specification defines: (1) primary deliverable, (2) target audience, (3) goal/outcome, (4) pages/screens, (5) features/functionality, (6) timeline/deadline, (7) budget, (8) responsibilities for content/assets/hosting, (9) acceptance/approver. A dimension contributes 1 if at least one valid Confirmed item exists and there is no unresolved conflict for that dimension; otherwise 0. Show the actual dimension list and note that one confirmed responsibility does not imply *all* roles are settled. Other topic-level gaps may remain even with 9/9. Recompute from the newest analysis only; manual draft edits do not change it. Never set a scripted score to match the PDF's illustrative 2/9→8/9 (p. 7).

## 5. Merge and versioning

- The user can map a pasted answer to one or more question IDs. Raw answer text is an independent source; mapping is contextual and never by itself proof that the answer resolves the question.
- Re-analyze request + answer using their own offset spaces. Upgrade only when a supported topic has a precise, unambiguous, validated answer span, no incompatible active evidence, and the resolution rule matches that topic. An unrelated/vague reply leaves the prior item open. A conflict remains open and both sources remain visible.
- Append immutable logical analysis snapshots; reference previous finding through `resolvedFromFindingId` when appropriate. An answer can be associated with multiple questions and resolve multiple topics if each has its own evidence; no automatic mapping on unclear text.
- Recompute gauge and question list from active findings. Preserve prior analysis, original text and answer; never overwrite or silently discard evidence.
- Generated brief content and user edits are separate. If analysis changes after editing, display a refresh preview; preserve user edits until explicit replace/merge choice. A manual edit is labeled user-edited, not automatically client-confirmed.

## 6. Sharing, export and persistence

- Save local project objects as versioned JSON. Validate on load; storage quota/security exceptions show a warning and leave in-memory data usable. Explicit deletion and clear-all controls. Full schema and retention: [backendschema.md](backendschema.md).
- Proposed fragment wire format `#br1.<codec>.<base64url>` where `codec` is `d` (deflate-raw when both encode/decode supported) or `p` (plain UTF-8). Include only a versioned edited-draft payload, not the request, answers or history unless user deliberately added them to the draft. Encode with `TextEncoder`, bytes→base64url; reverse via `TextDecoder` and validate schema/limits. If raw compression is unsupported, use plain; if recipient cannot decode `d`, show copy/export guidance rather than silently losing content. Ensure fallback capability is tested, not assumed.
- Fragments are not normally sent in HTTP requests, but full URLs can appear in browser history, clipboard, screenshots, extensions, synced history, and external messaging; recipient and any link holder can read contents. Not encrypted; no remote revocation. Warn before sharing. No invented guarantee of privacy.
- Proposed maximum share URL length: 8,000 characters; if exceeded, explain and offer Markdown copy. This is a conservative app policy, not a universal browser limit. Protect decoding with compressed input, expanded output and payload-size caps; reject malformed/unrecognized versions or decompression bombs.
- Generate Markdown/plain text from structured data or user-edited content as text, never HTML. Print via `window.print()` with print stylesheet; actual PDF saving and page count depend on browser/printer.
- Clipboard API on secure contexts; best-effort `execCommand('copy')` fallback where supported. If both fail, reveal selectable text and instructions. Do not claim the fallback works everywhere.

## 7. UI, safety, and privacy

- Construct dynamic content using `textContent`, text nodes and element APIs; do not insert user-controlled HTML, Markdown-rendered HTML, attributes or links without strict validation. Highlight by slicing source into validated spans and creating `<mark>` nodes. Resolve overlapping spans deterministically; preserve underlying text exactly. No `eval`.
- CSP suggested at static host: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. Validate against actual app/hosting; no inline script/style unless a nonce/hash or separate files. `frame-ancestors 'none'` may prevent embedded previews; revisit if embedding is a product requirement. CSP headers may not be available on every static host.
- No third-party fonts are required; use system fonts, avoiding external font requests. If using external fonts later, revise privacy/CSP/offline claims.
- Persist no data remotely. Local storage is origin-scoped, unencrypted and readable by other scripts/extensions with access; not a secure vault. Shared computers and link recipients create privacy risk. No PII telemetry.

## 8. PWA and offline

Precache a versioned same-origin app shell on install. Cache-first only for explicitly listed static assets; do not cache user content or arbitrary URLs. Activate deletes only obsolete BriefReady-owned caches. Handle update and first-install failure; test hard reload after a successful online visit. HTTPS/localhost and service-worker browser support are prerequisites; installation UI varies by browser. No external assets at runtime.

## 9. Non-functional targets & verification

| Area | Target / evidence |
|---|---|
| Analysis speed | PDF target <100 ms (p. 5); benchmark analyzer only with published device, browser, input corpus/length, warm-up and p95/sample size; no universal promise. |
| Usability | First review target <60 s, observed in user testing (p. 13). |
| Tests | PDF proposes 40+ `node --test` cases (p. 9); prioritize meaningful cases over count, with deterministic fixtures and invariant tests. |
| Accessibility | Keyboard, semantic headings/labels, visible focus, live feedback, reduced-motion; ≥4.5:1 normal-text contrast. Manual and automated checks. |
| Devices | Proposed support: current stable Chrome, Firefox, Safari and Edge, desktop/mobile; feature-detect codecs, clipboard, SW; document actual results. |

## 10. Optional Scope Drift Radar

A baseline is a user-confirmed snapshot of selected evidenced requirements, not the editable draft automatically. Compare only like-for-like recognized topic keys. Same explicit value = Already agreed; new explicit topic = Added; mutually exclusive explicit new value = Changed and/or Conflict (use Conflict for incompatible active evidence, Changed only as a comparison candidate); uncertain semantic mapping = Needs review. Multiple classifications need clear definitions and deterministic precedence. Both old and new citations appear where available; Added naturally has no old citation. Human approval is outside automatic analyzer authority. Gated because the PDF conflicts on delivery timing (pp. 6, 11 vs 13).
