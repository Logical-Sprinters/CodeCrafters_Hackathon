# BriefReady — Working Frontend

A fully working, offline-first frontend built from the 18 Stitch design screens in this repo
(`briefready_*` folders) and wired to the workflow in `BRIEFREADY_WORKFLOW_GUIDE.md`.

**Run it:** open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

No build step, no backend — the analyzer runs 100% on-device (plain HTML/CSS/JS).

## Files

| File | What it is |
|---|---|
| `index.html` | App entry point |
| `styles.css` | Editorial Stationery design system (Bodoni Moda / Gelasio / Raleway, terracotta `#882907`, paper `#FDF7F2`) |
| `app.js` | Hash router + offline `BriefAnalyzer` + all 19 screens with live state (localStorage) |

## Workflow map — every button is functional

| Screen | Route | What works |
|---|---|---|
| 1 Splash | `#/welcome` | 2s auto-reveal → tap / swipe-up to enter |
| 2 Onboarding (3 steps) | `#/welcome` | Next / Back / Skip, step indicator, Continue to sign in |
| 2b Role sign-in | `#/signin` | 5 demo roles autofill Role / Workspace / Name / Email / Passcode, eye toggle, validation |
| 3 New request | `#/new` | Paste, Paste-from-clipboard, Upload `.txt`, Clear, 20,000-char limit, 3 sample cards, Analyse → workspace |
| 4 Request (annotated) | `#/workspace/request` | Green confirmed / wavy-amber unclear / red missing highlights; tap any → inspector sheet → Add to questions; readiness arc + See all 9 essentials |
| 6 Readiness panel | drawer | 240°-style % circle, 9 essentials list, Turn gaps into questions |
| 5 Findings | `#/workspace/findings` | Confirmed/Unclear/Missing stat cards, filter chips, bookmark stars, + Add question |
| 7 Questions | `#/workspace/questions` | P1/P2/P3 filters, Include checkboxes, Send-to-client preview, Copy all / chat / email, Paste reply |
| 8 Paste client reply | `#/paste-reply` | Questions-you-sent list, editable reply box, Merge answers |
| 9 Merge result | `#/merged` | **2/9 → 8/9 (+6 confirmed)**, timeline conflict Keep original / Use 20 Dec, Still missing + Add question, Open brief |
| 10 Editable brief | `#/workspace/brief` | Paper sheet + DRAFT / 8/9 READY / AGREED stamp, click-any-pill inline edit + Save, Undo/Redo, bullet/paragraph toggle, Outline, Checklist link, Export |
| 10b Deliverables checklist | `#/checklist` | Check/uncheck with live Confirmed/Open counts, Preview, Export & share |
| 11 Export & share | modal | Copy text / Markdown / email-ready, Print or save as PDF, Create share link (I-understand gate) → Copy link / Open |
| 11b Shared brief view | `#/shared?d=…` | Read-only public view, brief text encoded in the URL (no database), Copy share link, Print / Save PDF, 404 state |
| 12 Radar setup | `#/radar` | Brief picker, editable new-message box, Compare with brief |
| 13 Scope drift scan | `#/drift` | Animated radar sweep, Drift: 4 changes / Agreed: 3 items, Added/Changed/Conflicting/Already-agreed filters, Approve / Decline / Discuss (recorded) |
| 14 History | `#/history` | Search, status filters, open request, Delete with Undo toast |
| 15 Settings | `#/settings` | Reduce-motion switch, Text-size slider 14–22px with live preview (applies app-wide), Clear all history (confirm modal), Install, How BriefReady decides |
| 16 System states | `#/states` | All 6 states + 404 with live triggers (too-long, nothing-to-analyse, could-not-analyse, offline, copy-blocked, toasts) |

## Offline analyzer

`analyze()` in `app.js` classifies any pasted message against 9 essentials
(Deliverables, Features, Audience & goal, Look & feel, Content & assets, Timeline,
Budget, Hosting & platform, Sign-off owner): confirmed phrases are quoted verbatim,
vague words (`modern`, `ASAP`, `flexible`, `premium`, `clean`, `minimal`, `luxury`…)
are flagged unclear, and missing essentials become P1/P2/P3 questions.
Try the guide's custom input on the New Request screen:

> Hey! We need a clean brand identity and 6-page Shopify store for our skincare launch ASAP. Needs to feel minimal and luxury. Budget is $6,000 and we want customers to subscribe monthly.

State (user, requests, brief edits, bookmarks, drift decisions, settings) persists in
`localStorage`, so the full demo flow survives a page refresh.
