# BriefReady — Application Flow

**Status:** Proposed flow based on `BriefReady-Round1-Updated.pdf`, especially pp. 4–7. No running application was supplied or verified. Detailed rules: [trd.md](trd.md).

## 1. End-to-end overview

```text
Start / local history
  ├─ New → paste request / select example / import .txt
  └─ Open local project → restore saved state
          ↓
 Validate → Analyze locally → Review original + findings + x/9
          ↓                             ↑
 Questions (P1 → P2 → P3) → copy → client replies externally
          ↓
 Paste answer + associate question(s) → analyze + conservative merge
          ↓
 Review updated evidence, unresolved gaps and conflicts
          ↓
 Editable DRAFT + checklist → Copy / Markdown / email text / Print / Share
          ↓
 Optional, separately gated: explicitly set agreed baseline → compare new text
          → review drift candidates and decide manually
```

## 2. Screen-by-screen flow

### A. Start / request
1. User chooses **New**, opens local history, clicks an example, pastes text or imports a `.txt` file. Example selection replaces input only after confirmation if existing unsaved text would be lost.
2. Display character count against proposed 50,000 UTF-16-unit limit. Enable Analyze only for non-whitespace input within the cap. Ctrl+Enter / Cmd+Enter is an alternative to the button.
3. Invalid extension/unreadable file, too-long input or blank input → explain the issue; keep existing data intact. Do not silently truncate. No file upload to a server.

### B. Analysis / review
1. Analyzer processes the original locally. If it fails, preserve text and show retry/manual-copy options.
2. Show original text with evidenced spans, three labeled lists and `x/9` gauge. Each supported item links to exact quote; a Missing item says **No source quote**. An Unclear conflict shows all conflicting quotes.
3. Use both status labels/icons/patterns and color. Clicking a finding focuses its quote if a span exists. Unmatched text is not interpreted as confirmed. Explain that absence means “not detected”, not proof of absence.
4. Local save can succeed, fail or be disabled. Report the real state; never silently claim a successful save.

### C. Questions
1. Open Questions; view each with priority, relevant topic and linked finding. P1 first. P1/P2/P3 are suggested triage, not contractual advice.
2. Copy individual/all questions. If clipboard is blocked, offer manual select/copy. The user sends them through their own channel; the app does not send messages.
3. Questions remain open until a supported, evidence-backed non-conflicting answer resolves them. A response can be attached to selected question(s) or left unlinked for manual review.

### D. Clarification / second pass
1. User pastes the client's written answer; selects related question(s), and chooses **Review answer**. The text remains separate from the original request.
2. Re-analysis shows a preview: newly supported items, still unclear/missing items, and conflicts, each with original or answer source citations. A question association does not prove resolution.
3. Apply the new analysis snapshot; old snapshot, question and answer remain available in the project. If no supported answer is found, show **Still needs clarification**. Conflicts never overwrite previous quotes; ask a new question.
4. Gauge recomputes from the new snapshot. It can rise, stay unchanged or fall if a new conflict emerges; never animate a hard-coded result. If a draft has edits, offer a diff/preview before replacing generated portions.

### E. Draft, checklist and output
1. Generated brief is visibly **DRAFT**. Confirmed details cite their sources. Other details are **To be confirmed**. Checklist states Confirmed/TBC; findings and editable text are separate.
2. User edits draft. Clearly label user-edited text; changing text does not upgrade the underlying finding or represent client agreement. Persist on explicit save / safe autosave with actual save status.
3. Actions: copy plain text, copy/download Markdown, copy email-ready questions, browser print (user may choose Save as PDF), and create share link. None automatically emails the client.
4. Before sharing, show exactly what is included and warn: anyone with the link can read it, links are unencrypted and cannot be revoked remotely. Only create after user confirms. Oversized/unsupported encoding → copy Markdown instead. Shared viewer validates payload and treats it as untrusted plain text; no automatic local import.

### F. Optional I-3: scope drift
1. User explicitly selects and marks an evidenced baseline as agreed; show warning that it is their decision. Snapshot is retained separately from the editable draft.
2. Paste a new message; analyze and compare with the baseline. Show **Added**, **Changed**, **Conflict**, **Already agreed**, and **Needs review** as applicable. Link new and baseline source quotes where they exist.
3. User reviews candidates and discusses them externally. No automatic price, scope change, client acceptance or approval. Feature is a gated stretch: the PDF calls it both a named improvement and a future item.

## 3. State and transitions

| Current state | Event | Next state / invariant |
|---|---|---|
| Empty | valid text | Ready; original not mutated |
| Ready | Analyze succeeds | Reviewed, analysis v1 with validated evidence |
| Ready | invalid / analyzer error | Ready with error; text preserved |
| Reviewed | copy questions | Reviewed; open questions unchanged |
| Reviewed | paste answer | Answer pending; no upgrade yet |
| Answer pending | preview valid merge | Merge preview; source snapshots preserved |
| Merge preview | apply | Reviewed, appended analysis v2+, gauge recomputed |
| Reviewed / Draft | edit draft | Draft dirty/user-edited; no change to evidence statuses |
| Draft | save fails | Draft remains in memory, unsaved warning |
| Draft | create share | Read-only fragment link if user consents and payload fits |
| Any saved project | delete confirmed | Local project removed; shared copies cannot be revoked |
| Reviewed | set agreed baseline explicitly | Snapshot created; no automatic client approval |

## 4. Representative fixture (illustrative, not the PDF's complete demo)

Input: `We need a website for our bakery ASAP.`  
- Confirmed: primary deliverable `website`, with exact request quote.  
- Unclear: `ASAP` — ask for a concrete deadline.  
- Missing/not detected: audience, goal, pages, features, budget, responsibilities, acceptance.  
- Proposed gauge: 1/9, because a deadline has not been confirmed. Exact output depends on implemented patterns; no assumption that “bakery” identifies a target audience.  
Answer attached to deadline question: `The deadline is 30 April 2027.` → only upgrade if the explicit-date rule recognizes that exact answer and no conflict exists; cite the answer span. Do not infer a timezone or hours.

## 5. Other paths

- **Offline:** after successful installation/cache, app shell and local data remain usable if the browser permits; first visit cannot be guaranteed offline.
- **History unavailable/full:** keep current project in memory; offer export and report that refresh may lose it.
- **Invalid shared URL:** show error, do not execute content or overwrite existing project; allow navigation home.
- **Privacy:** source text does not leave device through analysis; a deliberately created share link contains the draft and can be forwarded.
- **Navigation:** protect unsaved changes on destructive actions; accessible focus moves to errors and new results.
