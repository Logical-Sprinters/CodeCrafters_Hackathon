# BriefReady — Implementation Plan

**Filename:** `implimatation.md` retained exactly as requested.  
**Status:** Proposed execution plan, not implemented code or a test report. Based on `BriefReady-Round1-Updated.pdf`, particularly pp. 6, 9–12. Official round dates and build-window rules must be confirmed; this document does not invent deadlines or certify compliance.

## 1. Delivery strategy and gates

Build the smallest reliable vertical slice first: paste → analyze → quote-backed review → questions → client-answer merge → editable draft → copy/print. Then finish I-1 and I-2, storage and resilience. Implement I-3 Scope Drift Radar only after a product decision resolves the PDF's contradiction about current versus future scope (pp. 6, 11 vs 13). Defer ornamental work before compromising provenance or conflict safety.

**Non-negotiables:** no invented confirmed facts; preserve exact source spans; no automatic conflict overwrite; no server/database/paid AI API; no disclosure of local text through analytics or external resources. Do not claim tests, interviews, compliance or deployment happened until evidence exists.

## 2. Decisions before product coding

| Decision | Action / exit criterion |
|---|---|
| Official timeline and rules | Obtain organizer-provided build window, round deadlines and official rules. Keep pre-window planning distinct from in-window code and disclose as required. Do not manipulate commit dates. |
| Team identity | Resolve “Code Sprintrs” on cover versus “Algo-Rithm Wale” elsewhere; verify spelling and contributions with members. |
| Release scope | Confirm core + I-1 + I-2; explicitly record whether I-3 is in release, gated stretch or NEXT. |
| Gauge | Approve the proposed nine dimensions and non-completeness explanation in TRD §4. PDF names no dimensions. |
| Engine coverage | Approve initial English rule set, negation handling, topic keys, answer associations and conservative conflict rules. |
| Limits | Validate proposed 50,000-code-unit inputs, cumulative answer cap, storage limits and 8,000-character share URL cap on target browsers. |
| Privacy | Review share warning, local-history behavior and included draft payload. No raw sources included in share unless user added them to the draft. |

## 3. Proposed repository structure

```text
/
├── index.html
├── styles/
│   ├── app.css
│   └── print.css
├── src/
│   ├── app.js              # UI state and event orchestration
│   ├── analyzer.js         # pure extraction, evidence and questions
│   ├── rules.js            # supported patterns, dimensions, priorities
│   ├── merge.js            # pure answer resolution/conflict handling
│   ├── drift.js            # optional baseline comparison
│   ├── render.js           # safe DOM/text rendering and annotations
│   ├── brief.js            # generate draft/checklist as plain text
│   ├── storage.js          # validated versioned localStorage adapter
│   ├── share.js            # fragment encoding/decoding and limits
│   └── export.js           # clipboard, download and print adapter
├── tests/
│   ├── fixtures/           # invented/anonymized cases, documented origin
│   ├── analyzer.test.js
│   ├── merge.test.js
│   ├── storage.test.js
│   ├── share.test.js
│   └── drift.test.js       # only if scope enabled
├── icons/                 # original/self-hosted PWA assets
├── manifest.webmanifest
├── sw.js
├── vercel.json
├── package.json           # {"type":"module","scripts":{"test":"node --test"}}
└── docs/                  # source decisions and evidence reports
```

No runtime dependencies or build step. A minimal package manifest only declares ES-module semantics and a test script; no npm installation is needed. Use a current supported Node version and record its actual version in test evidence. Static serving is required; `file://` is not the supported deployment method.

## 4. Milestones and acceptance gates

### M0 — Planning, provenance and clean setup
- Confirm decisions above and create the appropriate repository when the official rules permit.
- Create an issue/checklist for every PRD FR-ID. Separate planned work from completed work.
- Set up original assets and document any licensed material; use system fonts to avoid remote dependencies.
- **Gate:** scope decisions recorded, official dates entered from a real source, architecture and schema reviewed.

### M1 — Pure analyzer and fixtures
- Define dimension/topic/status enums, source-span validators and snapshot contracts.
- Implement bounded input, clause segmentation with offsets, supported explicit patterns, vague-term detection and negation-safe rules.
- Generate Missing findings and deduplicated prioritized questions. Compute gauge from current evidence, not a static demo script.
- Add adversarial and non-matching fixtures; do not interpret a rule miss as proof of absence.
- **Gate:** all Confirmed findings have exact valid quotes; Missing has no invented quote; unsupported semantics do not become Confirmed; deterministic outputs for identical inputs apart from injected IDs/timestamps.

### M2 — Core UI and I-1 annotated request
- Implement responsive input, examples and accessible `.txt` import. Add labels, keyboard shortcut, visible limits and preserved input on errors.
- Render source text and findings with DOM text APIs only; offset-based annotations and accessible explanations; Missing gaps shown separately.
- Add tabs/sections and text-based gauge explanation; draft generation and basic question copying.
- Deploy an early static HTTPS preview; verify served headers and actual resource requests.
- **Gate:** primary flow works by keyboard and on mobile; original text is unchanged by highlighting; no injection execution; question copy has manual fallback.

### M3 — I-2 answer merge
- Store replies as independent raw sources. Allow explicit question association and preview before applying merge.
- Match supported precise answers by topic; preserve unrelated gaps and conflicting quotes. Append analysis versions and reference resolved prior findings.
- Update gauge and active questions. Preview generated changes without overwriting edited draft content.
- **Gate:** exact evidence shown for each upgraded finding; conflicts never silently resolve; vague/unrelated replies do not increase score; previous snapshot remains inspectable.

### M4 — Draft, history and output
- Add editable DRAFT, TBC checklist, user-edit labeling, local save/open/delete and storage error states.
- Implement copy/plain text, Markdown download, email-ready text and browser print. No messaging integration.
- Implement versioned share payload, UTF-8/base64url codec and optional deflate-raw with bounded decoding. Privacy confirmation comes before link creation.
- **Gate:** Unicode round trip; edited content preserved; malformed/oversized shares rejected safely; no request/answer/history accidentally included; storage errors do not falsely report success.

### M5 — Offline and polish
- Add manifest, self-hosted icons and versioned app-shell service-worker cache; first successful visit required.
- Add tested dark-mode tokens, toasts, empty/error states, reduced motion and print CSS.
- Verify no runtime requests to analytics/fonts/APIs; test both secure and unsupported-feature paths.
- **Gate:** offline-after-cache works; fresh offline visit fails clearly; SW updates do not wipe user projects; real contrast and keyboard checks recorded.

### M6 — Optional I-3 Scope Drift Radar
- Implement only if approved. User explicitly selects and snapshots an agreed baseline.
- Compare recognized topic/value pairs conservatively; show Added/Changed/Conflict/Already agreed/Needs review with available source citations.
- Preserve baseline and new message; never auto-approve, reprice or overwrite scope.
- **Gate:** comparisons with unsupported synonyms are Needs review, not misleading equivalence; changed/conflicting cases are distinguished per TRD; baseline selection does not claim verified client consent.

### M7 — Validation and release evidence
- Run automated tests and manual matrix; conduct the PDF's proposed five-person usability sessions if consent and time permit. Record actual sample size if fewer participate.
- Fix the top three observed issues, rerun regressions and publish actual known limitations.
- Record performance and Lighthouse results with environment, date and methodology—not invented scores.
- Verify public links in a signed-out/private browser when appropriate; add release tag, actual contribution log, disclosure and demo only after work is complete.
- **Gate:** release checklist below met; unimplemented features remain explicitly labeled future/gated.

## 5. Test plan and traceability

The PDF proposes 40+ `node --test` tests (p. 9). Plan at least 40 meaningful automated assertions/cases; the list below is a coverage target, not an executed test report. Browser-only DOM, clipboard, print and service-worker behavior also needs real browser testing; Node tests alone cannot prove it.

| Group | Required cases / expected behavior | PRD |
|---|---|---|
| Input | empty, whitespace, at limit, over limit, unreadable `.txt`, unexpected extension, CRLF, emoji, mixed Unicode | FR-01 |
| Extraction | explicit website; explicit date; vague ASAP/modern/simple; negated blog; unsupported sentence; duplicate topic; multiple deliverables | FR-02/03 |
| Evidence | quote slice equality; offset bounds; answer offset separate from request; no evidence for Missing; two quotes for conflicts; no split surrogate pairs | FR-04/05 |
| Questions/gauge | P1 ordering; topic dedupe; all nine dimension records; partial dimension explanation; no overcount from duplicates; conflicts remove counted status | FR-06/08 |
| Merge | specific answer resolves; vague answer does not; unrelated reply stays open; opposite value conflicts; prior missing survives without counterpart; multiple replies; preserve user-edited draft | FR-07/09 |
| Share | plain codec round trip; compressed path where supported; UTF-8 emoji; unsupported codec/version; invalid base64; malformed JSON; oversized expanded payload; URL too long; no unintended source data | FR-10 |
| Storage | valid save/load; schema failure; quota error; blocked storage; partial index write; deletion; cross-tab conflict; migration refusal for unknown version | FR-11 |
| Drift (if built) | Added, Changed, Conflict, Already agreed, Needs review; absent old quote for Added; baseline unchanged until explicit action | FR-12 |
| UI/security | `<img src=x onerror=alert(1)>`, `<script>`, malicious-looking Markdown links and very long text remain inert text; highlight overlap preserves content | FR-05/13 |

### Manual browser matrix

| Scenario | Observe / retain evidence |
|---|---|
| Current Chrome, Firefox, Safari, Edge; desktop/mobile | Declare exact tested versions/devices; list failures instead of assuming support. |
| Keyboard + screen reader | Skip link, focus order, labels, dialog trap/Escape/return, result/copy announcements. |
| 320 CSS px, 200% zoom, both themes | Reflow, no hidden actions, measured contrast, visible focus. |
| Clipboard denied/unavailable | Manual text copy available; no false success toast. |
| Offline after cache vs first visit | Core cached app works; first-visit limitation clear. |
| Service-worker upgrade | Versioned caches change safely; local projects remain. |
| Browser print | DRAFT, TBC and checklist visible; no clipped content; multi-page acceptable. |
| Shared link new tab | Validation, readable draft, privacy scope, no automatic history overwrite. |
| Storage unavailable / two tabs | Unsaved warnings and conflict prompt; user text not silently lost. |

### Performance method

Time analyzer execution with `performance.now()` separately from input/rendering, using a documented fixture corpus at typical and maximum lengths, warm-up iterations and a recorded sample count. Report median and p95, browser/device/OS and any limit-triggered rejection. PDF's <100 ms is a target, not a measured fact. Time the end-user first-review task separately against the <60 s goal. Profile large-input regex patterns for pathological backtracking and cap work; switch to bounded/linear scans if needed.

## 6. Team mapping — verify before assignment

PDF p. 12 lists: Shivansh Gupta (product/PM), Smeet Jariwala (frontend), Prafull Mayank Singh (engine), Prince Rana (QA/research), Omkar Solat (DevOps), Abhay Parihar (docs/demo). Treat these as source-listed proposed responsibilities, not independently verified completed contributions.

Recommended split: PM owns scope/deadlines; frontend owns I-1/accessibility; engine owns extraction/merge/codec and optional radar; QA owns fixtures/manual matrix and consent-based user testing; DevOps owns static deployment/PWA/CSP; docs owns architecture/limitations/demo. **PDF inconsistency:** p. 12 labels the share codec “I-3”, while p. 6 defines I-3 as Scope Drift Radar; use p. 6's feature naming pending team confirmation.

## 7. Release checklist

- [ ] Official dates, rules, team name and actual contributors verified; placeholders removed.
- [ ] PRD acceptance criteria linked to passing tests or clearly marked deferred.
- [ ] Confirmed evidence invariant, conservative conflict handling and XSS-safe rendering verified.
- [ ] No undeclared APIs, runtime packages, analytics, remote fonts or accounts.
- [ ] Nine dimensions and gauge limitation visible; illustrative demo counts not hard-coded.
- [ ] Edited draft survives re-analysis; local storage warnings are accurate.
- [ ] Clipboard fallback, share limits, share warning, print and offline-after-cache tested.
- [ ] Supported browser/device results and actual performance numbers recorded.
- [ ] Scope Radar honestly labeled according to agreed scope and actual implementation.
- [ ] User testing, research records and disclosures reflect what really happened.
- [ ] Deployment/repo/Drive/demo links working and appropriately permissioned.
- [ ] Release tag, change log, rollback instructions and known limitations published.

## 8. Rollback and handover

Static release rollback restores the previous known-good asset version via the host; verify how SW updates affect cached clients. Never destructively migrate local data on app startup without validation and recovery. Retain schema version compatibility or offer an export path. Handover should include actual test output, unresolved issues, rules coverage limits, local-data caveats, deployment settings, feature status and ownership—not just this plan.

**Related specifications:** [prd.md](prd.md), [trd.md](trd.md), [appflow.md](appflow.md), [ui-ux.md](ui-ux.md), [backendschema.md](backendschema.md).
