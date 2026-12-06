# BriefReady — UI / UX Specification

**Status:** Proposed design for the concept in `BriefReady-Round1-Updated.pdf` pp. 4–7, 9–10. Colors, breakpoints and copy below are design proposals, not claims of an existing UI.

## 1. Design intent

Help users distinguish what is actually written from what needs a decision. The interface should be quick, calm, source-first and editable. Default to **DRAFT**, never give an impression that unverified scope is approved. No sign-in or onboarding required.

## 2. Information architecture

- **Start:** new request, examples, `.txt` import, local history.
- **Review:** original text, status filters, findings, nine-dimension gauge.
- **Questions:** P1/P2/P3 questions and copy actions.
- **Answers:** paste reply, map to questions, preview/apply merge.
- **Brief:** editable draft, deliverables checklist, export/share controls.
- **Scope Radar:** optional, gated feature with explicit baseline setting and comparison.
- **Settings/help:** appearance, local data management, privacy and limitations. No account settings.

## 3. Page layout

### Desktop (proposed ≥ 960 CSS px)
```text
┌ BriefReady [New] [History]                     [Theme] [Help] ┐
│ Paste request, import .txt, or choose example                 │
│ [Original / annotated source] │ [Review | Questions | Brief]  │
│                              │ Gauge x/9 + status filter       │
│ text + safe span highlights  │ Finding + quote / gap message  │
│                              │ Clarification & output actions  │
└ Local-only notice + save state ────────────────────────────────┘
```
Use resizable or balanced columns; long quotations wrap. Original remains visible when reviewing evidence. Do not rely on hover to reveal essential information.

### Tablet / mobile (< 960 px)
Single-column layout: input → analysis summary → tabs/sections → annotated original and cards. Findings may jump to a source section and return. Buttons wrap; no horizontal scrolling except explicit code-like content. Respect browser text zoom and safe areas. Proposed touch targets ≥44×44 CSS px where feasible.

## 4. Component specifications

| Component | Content and interaction |
|---|---|
| Input panel | Labeled multiline textarea, example chips, `.txt` picker/drop zone, live count and maximum; Analyze button and shortcut hint. Drag/drop has a keyboard-accessible file-picker alternative. |
| Save status | “Saved locally”, “Saving…”, or “Not saved—storage unavailable”; do not show success before write completes. |
| Annotated original | Green solid underline for confirmed evidence; amber wavy underline for unclear evidence; red dotted gap markers in adjacent summary only because a gap has no source span. Overlapping highlights get consistent precedence and a list of associated findings. Focus/click opens explanation and resolving question. |
| Finding card | Status icon + text label, short field label, exact quotation and source (request/answer); for Missing show `No source quote · To be confirmed`. For conflicts show both quotes. |
| Gauge | `x/9 dimensions have at least one confirmed detail` plus list of dimensions and conflicts. Do not call it total scope completeness; remaining topic-level gaps can exist. Update with accessible text and reduced-motion support. |
| Questions | Priority badge + accessible plain-text meaning, question, linked issue and copy button; copy-all orders P1→P3. |
| Answer composer | Answer textarea, selectable question associations, review button, merge preview with previous vs new evidence, Apply / Cancel. Unrelated and vague responses remain open. |
| Brief editor | DRAFT badge, editable textarea/structured editor, explicit user-edited label, evidence view kept separate, TBC indicators, checklist. Show refresh preview before replacing edits. |
| Share dialog | Preview included draft, plain-language privacy warning, Cancel / Create link, then copy action. Explain links cannot be remotely revoked. |
| History | Local project titles, updated time, open, delete; confirm destructive actions and offer export before clearing all. Avoid exposing saved content on shared screens unnecessarily. |
| Radar (optional) | User-selected agreed baseline snapshot; pasted comparison and categorized candidates; citations on both sides where available; Needs review for uncertain matches. |

## 5. Visual tokens (proposed, validate contrast)

- Neutrals: canvas `#F7F6F2`, surface `#FFFFFF`, text `#1D1B20`, border `#D8D5CF`.
- Accent `#5134B6`; use white text only after checking actual contrast for every state.
- Status text colors on white: confirmed `#166534`, unclear `#92400E`, missing/conflict `#991B1B`. Use icons and wording as well as color. Validate every text/background pairing, including dark mode and disabled states, rather than assuming a token alone is compliant.
- System font stack, sizes: body 16 px, secondary ≥14 px, clear heading hierarchy, 1.4–1.6 line height; spacing increments 4/8/12/16/24/32 px.
- Dark mode uses dedicated tested tokens and `prefers-color-scheme` as an initial preference; explicit user choice may be locally stored. Respect `prefers-reduced-motion`.

## 6. Accessibility checklist

- Semantic landmarks, one H1, skip link, correctly associated labels and descriptive buttons; do not place interactive elements inside other interactive elements.
- Fully keyboard-operable input, tabs, finding-to-quote navigation, dialogs, file input and exports; focus visible and restored after dialog close. A modal traps focus and closes with Escape.
- Announce analysis completion, copy status and errors in an appropriate `aria-live` region without repeatedly reading all findings. Mark invalid inputs with clear messages.
- Highlights must be readable via finding cards and text labels; don't rely on color, hover or gauge graphics. Tooltip content is also available on focus/click and stays dismissible.
- Contrast target ≥4.5:1 for normal text (3:1 for large text and essential UI components as applicable); test both themes, focus, states and overlays.
- Zoom to 200%, reflow at 320 CSS px, screen reader and keyboard checks; respect reduced motion. Avoid claiming “full a11y” without audits.

## 7. States and suggested copy

| State | UI copy / action |
|---|---|
| Empty | “Paste a client request to start. Your analysis stays on this device.” |
| Too long | “This text exceeds the 50,000-character app limit. Shorten it before continuing.” Note internally the limit counts UTF-16 code units; user-facing count should match. |
| No detected evidence | “No supported detail detected. Check the original and confirm with your client.” |
| Missing | “To be confirmed · No source quote.” |
| Vague | “'ASAP' needs a specific deadline. What date should be used?” |
| Conflicting | “These statements may conflict. Review both before agreeing.” |
| Copy blocked | “Copy was blocked. Select the text below and copy it manually.” |
| Local save failure | “Could not save on this device. Copy or export before closing.” |
| Share warning | “Anyone with this link can read the included draft. Do not share confidential information unless you intend to. Links cannot be revoked here.” |
| Offline first visit | “Offline access requires a previous successful visit and cached app files.” |
| Invalid link | “This link is invalid or unsupported. Open BriefReady to start a new draft.” |

## 8. Print and exported text

Print stylesheet hides navigation and editing controls, retains DRAFT, date if explicitly supplied, TBCs, checklist and citations, and allows page breaks. One page is a demo aspiration, not a hard guarantee. Avoid displaying private raw source text in the shared draft unless the user chooses to include it; print must reflect preview. Print/Save as PDF is browser-operated.

## 9. Design validation

Run task-based testing with the PDF's proposed five users: identify confirmed vs unclear, copy a question, attach an answer, inspect conflict, edit/export and understand link visibility. Capture device, observed problems and top three fixes; do not fabricate results. Check 320 px/mobile, desktop, dark mode, keyboard, reduced motion, print, offline-after-cache and long/untrusted text. See [implimatation.md](implimatation.md).
