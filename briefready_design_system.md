---
name: "BriefReady — Terra Editorial Design System"
description: "Warm Terra palette (light mode) and editorial typography (Bodoni Moda, Raleway, Gelasio) for BriefReady, featuring glossy terracotta hero cards, clean sans-serif list cards, and a compact floating icon pill dock."
---

## Overview

BriefReady is a mobile-first (390×844 portrait PWA) tool for freelancers and small agencies reading messy client messages on a phone between chats. Its design language is **"Terra Markup"**: light sandstone and alabaster surfaces paired with rich glossy terracotta hero cards, crisp sans-serif card metadata, and a minimal top text-tab header with a compact floating icon-only bottom pill dock. Dark mode is disabled for now.

Every screen uses **one hero morphism and at most one supporting morphism**, never all at once:
- **Glassmorphism** (frosted 24px blur, 1px light inner border, >=70% opaque behind text): compact floating icon pill dock, bottom sheets, popovers, toasts, sticky headers.
- **Neumorphism** (soft dual shadow on sandstone base, inset when pressed): readiness dial, switches, paste well, search field.
- **Glossy Terracotta Card** (warm diagonal terracotta gradient, subtle inner highlight, stacked deck depth): featured example cards, onboarding hero, and radar summary cards.
- **Paper realism** (fine grain, hairline fold, distressed rubber stamp): the brief document, annotated request sheet, and DRAFT stamp.

## Colors

The Terra palette pairs warm sandstone (`#F7ECE4`) and alabaster (`#FFF8F5`) with rich terracotta (`#882907`) in light mode, and deep roasted umber (`#17120E`) and dark clay (`#241F1A`) with warm terracotta glow (`#FFB59F`) in dark mode. Semantic marker colors (botanical sage for confirmed, warm ochre for unclear, terracotta rose for missing) always pair with an icon and word.

```yaml
colors:
  tint-peach: "#FFDBD0"
  tint-sky: "#F1DCCD"
  tint-butter: "#F7E8C4"
  tint-mint: "#D6EFE0"
  unclear-badge: "#C98E38"
  on-unclear-badge: "#201B16"
  neu-shadow-light: "#FFFFFF"
  neu-shadow-dark: "#D7C3B5"
  light:
    base: "#F7ECE4"
    on-base: "#201B16"
    surface: "#FFF8F5"
    on-surface: "#201B16"
    on-surface-muted: "#57423C"
    paper: "#FDF7F2"
    on-paper: "#201B16"
    primary: "#882907"
    on-primary: "#FFFFFF"
    primary-soft: "#FFDBD0"
    on-primary-soft: "#3A0A00"
    confirmed: "#D6EFE0"
    on-confirmed: "#1B5E3F"
    unclear: "#F7E8C4"
    on-unclear: "#6B4E1B"
    missing: "#F6DFDC"
    on-missing: "#8F3A36"
    outline: "#8B716A"
  dark:
    base: "#17120E"
    on-base: "#EBE0D9"
    surface: "#241F1A"
    on-surface: "#EBE0D9"
    on-surface-muted: "#C5B2A4"
    paper: "#2B241E"
    on-paper: "#EBE0D9"
    primary: "#FFB59F"
    on-primary: "#5E1700"
    primary-soft: "#5E1700"
    on-primary-soft: "#FFDBD0"
    confirmed: "#075133"
    on-confirmed: "#92D5AD"
    unclear: "#4A3408"
    on-unclear: "#FFD67A"
    missing: "#690005"
    on-missing: "#FFB4AB"
    outline: "#A68B83"
```

## Typography

Editorial hierarchy pairing **Bodoni Moda** (high-contrast Didone serif, Google Fonts substitute for Flatline Serif) for display and screen headlines, **Raleway** (clean geometric sans, Google Fonts substitute for Ageo) for all UI controls, labels, and body copy, and **Gelasio** strictly for the client's own words and quotes. Sentence case everywhere.

```yaml
typography:
  display-dial:
    fontFamily: "Bodoni Moda"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 68px
    letterSpacing: -1.5px
  display-dial-mobile:
    fontFamily: "Bodoni Moda"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  display-metric:
    fontFamily: "Bodoni Moda"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -1px
  display-metric-mobile:
    fontFamily: "Bodoni Moda"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Bodoni Moda"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Bodoni Moda"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Bodoni Moda"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Raleway"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  quote-lg:
    fontFamily: "Gelasio"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  quote-sm:
    fontFamily: "Gelasio"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a 390×844 portrait mobile viewport with respected safe areas. A 4px base grid with 16px horizontal page margins and 12px–16px vertical card gaps keeps screens airy and scannable between client chats.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy uses warm sandstone neumorphism (`#FFFFFF` top-left / `#D7C3B5` bottom-right), terracotta-tinted claymorphism for primary CTAs, frosted glass for floating navigation and sheets, and warm cotton paper for brief documents.

## Shapes

Corner radii follow a clear containment hierarchy: 28px for bottom sheets, 20px for cards, 14px for inputs and paste wells, and full pills (`9999px`) for chips and buttons.

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 14px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is tactile and purposeful, respecting `prefers-reduced-motion` across all transitions.

```yaml
motion:
  state-change:
    duration: 160ms
    delay: 0ms
    timingFunction: ease-out
  button-inflate:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  sheet-enter:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  marker-draw:
    duration: 450ms
    delay: 70ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  toast-slide:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone**: Calm, factual, and transparent—like a sharp studio producer.
- **Capitalisation**: Sentence case across all headings, buttons, tabs, and chips.
- **Status clarity**: Every confirmed, unclear, or missing indicator pairs color with an icon and a word.

## Components

- `components/button.html` — `button-primary`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- `components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`, `chip-unclear`, `chip-missing`
- `components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- `components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
