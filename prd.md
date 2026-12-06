# BriefReady — Product Requirements Document (PRD)

**Status:** Proposed specification, not a claim that the product is already built  
**Source:** `BriefReady-Round1-Updated.pdf`, pp. 1–13. References below use PDF page numbers.  
**Product principle:** Quote what the client actually wrote, flag ambiguity, ask about gaps; never present an assumption as a confirmed requirement.

## 1. Product and problem

Freelancers and small teams receive informal requests without enough detail to agree on scope, dates, ownership or acceptance. Guessing can lead to rework and disputes. BriefReady turns one pasted message into a reviewable, editable **draft** brief, a checklist and prioritized questions; a second pass incorporates written client replies with provenance (pp. 2, 4–5).

**Primary users:** solo web developers, freelance designers and small delivery teams. **Secondary users:** clients responding to clarification questions. The PDF describes a lightweight workflow shortly after a request arrives, not an extended discovery process (p. 2).

## 2. Goals and non-goals

### Goals
- Give a user a useful first review and questions in **under 60 seconds** on a typical request; this is an unvalidated target, not measured performance (p. 13).
- Show an exact, verifiable source quote for **every Confirmed finding** (pp. 4, 10).
- Make unresolved decisions and uncertainty visible; retain human control of edits and approvals.
- Keep core processing and history local, with no account, backend database or paid AI API (pp. 5–6, 9).
- Support a second clarification pass and, subject to the scope decision below, a conservative scope-change comparison.

### Non-goals
Automatic acceptance of scope, automatic pricing, sending email/chat, account sync, analytics, server-side storage or authoritative legal/project-management advice. Industry templates, multilingual support and optional AI suggestions are later ideas, not release requirements (pp. 6, 13).

## 3. Scope and source conflicts

| Area | Proposed delivery decision | PDF evidence / ambiguity |
|---|---|---|
| Core | Paste/import, analyze, annotated review, questions, answer merge, editable draft and exports | pp. 4–5 |
| I-1 | Annotated request with evidence and ambiguity hints | p. 6 |
| I-2 | Two-pass Q&A and nine-dimension gauge | pp. 5–6 |
| I-3 | Scope Drift Radar **stretch / explicitly gated** until team confirms release scope | pp. 6 and 11 treat it as a named Round 2/3 commitment; p. 13 calls it NEXT/future. Do not describe as implemented until tested. |
| Extras | Local history, examples, `.txt`, keyboard shortcut; PWA/offline, dark mode and accessibility per PDF | pp. 6, 9 |
| Printing | Browser print dialog / Save as PDF; no promise of a generated PDF file or automatic one-page layout | pp. 4–5, 7 |

## 4. Users and jobs

| Persona | Job | Outcome |
|---|---|---|
| Freelancer | Turn a vague message into questions before quoting/building | Known facts and unresolved scope are visible |
| Small team lead | Agree on responsibilities and acceptance with the client | Draft/checklist with evidence and explicit TBCs |
| Client | Answer clear, prioritized questions | Corrections can be reflected in the next draft |

## 5. Functional requirements and acceptance criteria

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Request input | Paste text, choose an example or import a local `.txt`; source selection is metadata. Empty/whitespace-only input is rejected. A visible maximum is enforced without silent truncation. |
| FR-02 | Local deterministic analysis | Analyze only locally; identify supported deliverables, features, constraints, dates and responsibilities. Do not fabricate values or use remote APIs. Unsupported language/patterns remain unresolved. |
| FR-03 | Three review statuses | Confirmed = explicit, sufficiently specific, non-conflicting source evidence; Unclear = explicit text too vague, contradictory or incomplete; Missing = no supporting phrase for an expected dimension. A Missing item shows “No source quote” / “To be confirmed”, not a made-up quotation. |
| FR-04 | Provenance | Each Confirmed/Unclear finding has at least one exact source span with source type, source ID, start/end offsets and quote. Evidence is validated against original unmodified text. A contradiction retains both quotations. |
| FR-05 | Annotated request | Highlight actual evidence ranges without altering original content. Provide a non-color-only legend and accessible explanation. Missing has no text span: show a separate gap marker/list rather than a fake inline quote. |
| FR-06 | Questions | Generate relevant, deduplicated P1/P2/P3 questions from gaps/ambiguities; P1 first; copy all or individual questions. Priorities are heuristics, not claims about contractual importance. |
| FR-07 | Clarification | Accept pasted client reply, link answers to targeted questions explicitly where possible, re-analyze and append a new analysis version. Upgrade only if a specific unambiguous answer is evidenced; preserve conflicts and history. Do not erase unrelated missing items. |
| FR-08 | Gauge | Show `x/9` dimensions with at least one valid Confirmed finding and no unresolved conflict within that dimension. The denominator is a checklist indicator, not a percentage of complete requirements or a quality guarantee. A dimension may still contain other missing details. Definition is proposed in TRD §4. |
| FR-09 | Brief and checklist | Create an editable **DRAFT** with confirmed items and quotations; unresolved items say “To be confirmed”. Manual edits are explicitly user-edited, not automatically client-confirmed; keep original evidence separate. Checklist entries distinguish confirmed from TBC. |
| FR-10 | Export | Copy text / Markdown, copy an email-ready question message, browser print / Save as PDF, and optional URL-fragment share of the edited draft. No actual email sending. Warn about link privacy before creation. |
| FR-11 | Local history | Save, reopen and delete a local project; handle storage failures without falsely claiming save succeeded. Offer a clear-all action with confirmation. Browser data can be cleared by the browser/user. |
| FR-12 | Scope comparison | If I-3 is enabled, explicitly snapshot a user-selected agreed baseline, then compare pasted new text using supported rules; classify candidate Added, Changed, Conflict or Already agreed with evidence where available. Ambiguous/unsupported = Needs review. Human decides; no auto-approval or pricing. |
| FR-13 | Accessibility and resilience | Keyboard operation, labels, text status indicators, live status messages, reduced motion, responsive layout, text contrast target ≥4.5:1. Empty, long-input, clipboard, storage and offline errors are understandable. |
| FR-14 | Install/offline | PWA on supported browsers; works offline after a successful online visit and app-shell caching. No claim that first-ever access works offline. Serve on HTTPS or localhost. |

## 6. Core experience

1. Paste a request or load an example; optionally import `.txt`.
2. Analyze → inspect the original, status groups and gauge.
3. Review prioritized questions → copy to ask the client outside the app.
4. Paste the reply and associate it with question(s) → review upgrades and conflicts.
5. Edit the draft and checklist → copy, print or deliberately share.
6. Optional I-3: explicitly mark a baseline agreed, then compare another pasted request; inspect candidates and decide manually.

See [appflow.md](appflow.md) for state transitions and failure paths.

## 7. Success and validation

| Measure | Proposed method / target |
|---|---|
| First review speed | Time from starting paste to useful first review; target <60 seconds on a typical request. Record device, request, sample size and median/range. |
| Provenance integrity | Automated assertion: 100% of Confirmed findings have exact valid source spans; report failures and tested corpus. |
| First-pass clarity | In user testing, ask whether users can identify agreed facts and open decisions; record successes and failure reasons. |
| Engine speed | PDF target <100 ms for analysis (p. 5): benchmark locally on a declared device, browser, corpus and input size; report percentile/sample size. Not guaranteed on all devices. |
| User testing | PDF proposes five people and fixing top three issues (p. 11); record recruitment and observed results, do not claim they happened. |

Research numbers in p. 3 reflect different studies/populations and are not comparable; source documents and interview/survey records were not supplied independently. Do not present them as independently verified or infer survey results.

## 8. Dependencies, risks and decisions

- Deterministic patterns have limited recall; low confidence must become Unclear/Needs review, not a guess.
- Share links contain readable content and may exceed practical limits; provide copy fallback. Links cannot be revoked remotely in a no-backend design.
- Offline availability depends on prior cache installation and platform support; localStorage may be blocked or full.
- Input cap, exact pattern library, thresholds and baseline freezing are proposed implementation choices, not facts specified by the PDF.
- Confirm official Round 1/2/3 dates, rule text, team name discrepancy (p. 1 uses both “Algo-Rithm Wale” and “Code Sprintrs”), links and actual contributions with the organizers/team. The deck contains placeholders; do not assert compliance or completed work without evidence.

**Related:** [trd.md](trd.md) · [appflow.md](appflow.md) · [ui-ux.md](ui-ux.md) · [backendschema.md](backendschema.md) · [implimatation.md](implimatation.md)
