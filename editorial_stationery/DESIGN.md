---
name: Editorial Stationery
colors:
  surface: '#fff8f4'
  surface-dim: '#e3d8d0'
  surface-bright: '#fff8f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fdf2ea'
  surface-container: '#f7ece4'
  surface-container-high: '#f1e6de'
  surface-container-highest: '#ebe1d9'
  on-surface: '#201b16'
  on-surface-variant: '#57423c'
  inverse-surface: '#352f2a'
  inverse-on-surface: '#faefe7'
  outline: '#8b716a'
  outline-variant: '#dec0b8'
  surface-tint: '#a43d1b'
  primary: '#641800'
  on-primary: '#ffffff'
  primary-container: '#882907'
  on-primary-container: '#ffa286'
  inverse-primary: '#ffb59f'
  secondary: '#735850'
  on-secondary: '#ffffff'
  secondary-container: '#ffdbd0'
  on-secondary-container: '#795e56'
  tertiary: '#00326d'
  on-tertiary: '#ffffff'
  tertiary-container: '#004898'
  on-tertiary-container: '#98baff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59f'
  on-primary-fixed: '#3a0a00'
  on-primary-fixed-variant: '#832604'
  secondary-fixed: '#ffdbd0'
  secondary-fixed-dim: '#e1bfb5'
  on-secondary-fixed: '#2a1711'
  on-secondary-fixed-variant: '#594139'
  tertiary-fixed: '#d7e2ff'
  tertiary-fixed-dim: '#acc7ff'
  on-tertiary-fixed: '#001a40'
  on-tertiary-fixed-variant: '#004491'
  background: '#fff8f4'
  on-background: '#201b16'
  surface-variant: '#ebe1d9'
typography:
  display-xl:
    fontFamily: Bodoni Moda
    fontSize: 48px
    fontWeight: '500'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Bodoni Moda
    fontSize: 36px
    fontWeight: '500'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Bodoni Moda
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Bodoni Moda
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 30px
  quote-editorial:
    fontFamily: Gelasio
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  quote-client:
    fontFamily: Gelasio
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-lg:
    fontFamily: Raleway
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Raleway
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Raleway
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Raleway
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Raleway
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Raleway
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an editorial, hand-crafted stationery and magazine aesthetic tailored for a 1440px desktop web application in light mode. Designed for professionals who curate, review, and structure client briefs, the interface evokes the calm focus of heavy cotton paper, crisp ink, and considered typographic hierarchy.

The visual language blends **Editorial Minimalism** with **Tactile Stationery**:
- **Generous Whitespace:** Content breathes within wide, magazine-inspired margins, allowing complex client information to feel organized rather than crowded.
- **Tactile Paper Surfaces:** Warm sandstone and cream paper tones replace sterile white, paired with a subtle paper grain texture and 1px hairline rules.
- **Restraint & Craft:** No purple or blue gradients, no neon glows, no emojis, and no stock photography. Every visual element serves clarity and editorial poise.

## Colors

The palette is strictly light-mode, anchored in warm sandstone and terracotta ink.

- **Surfaces:**
  - **Page Background:** `#F7ECE4` (warm sandstone)
  - **Paper Documents:** `#FDF7F2` (soft ivory paper for brief documents and reading panes)
  - **Cards & Elevated Surfaces:** `#FFF8F5` (warmest cream for interactive cards and modals)
- **Typography & Rules:**
  - **Main Text:** `#201B16` (deep espresso ink)
  - **Secondary Text:** `#57423C` (muted umber for metadata, captions, and secondary labels)
  - **Hairline Dividers:** `#8B716A` at 20% opacity (`1px solid`)
- **Accents:**
  - **Primary Accent:** `#882907` (terracotta) paired with `#FFFFFF` text for primary actions
  - **Soft Accent:** `#FFDBD0` (pale terracotta wash) for active states, subtle highlights, and secondary badges
- **Semantic Status Colors:**
  Status indicators must always pair an icon with a text label—never rely on color alone:
  - **Confirmed:** Background `#D6EFE0`, Text `#1B5E3F`, Icon `check_circle`
  - **Unclear:** Background `#F7E8C4`, Text `#6B4E1B`, Icon `warning`
  - **Missing:** Background `#F6DFDC`, Text `#8F3A36`, Icon `cancel`

## Typography

The typographic hierarchy pairs high-contrast editorial serifs with clean, humanist sans-serifs and a warm literary serif for quoted material:

- **Bodoni Moda:** Reserved for page titles, section headers, editorial pull-quotes, and large numerals (such as brief completion counts or step numbers).
- **Raleway:** Used for all UI controls, navigation, labels, metadata, and standard body copy.
- **Gelasio:** Dedicated exclusively to client quotes and pasted message text to visually distinguish raw client input from structured UI.

All copy—including headings, buttons, and labels—must use **sentence case** and **left-alignment** to maintain an approachable, editorial reading rhythm.

## Layout & Spacing

Built for a **1440px desktop web application**, the layout uses a **12-column fixed-max-width grid** centered within the viewport:
- **Outer Margins:** `3rem` (48px) on the left and right edges of the 1440px canvas.
- **Column Gutters:** `1.5rem` (24px) between columns.
- **Rhythm:** Cards and paper document panes align to column spans (typically 4, 6, 8, or 12 columns) with generous internal padding (`space-lg` to `space-xl`) to preserve the magazine-like breathing room.

## Elevation & Depth

Depth is conveyed through **tonal paper layering** and **hairline rules** rather than heavy drop shadows:
- **Surface Hierarchy:** The base `#F7ECE4` sandstone canvas sits behind `#FDF7F2` paper documents, which in turn sit beneath `#FFF8F5` interactive cards and modals.
- **Hairline Rules:** `1px solid` borders in `#8B716A` at 20% opacity define structure and separate content regions cleanly.
- **Soft Warm Shadows:** When elevation is needed (such as floating modals or hovered cards), apply a diffused, low-opacity shadow tinted with warm umber (`#D7C3B5`)—never cold gray or black.
- **Paper Grain:** Apply a subtle, low-opacity paper grain texture across the `#F7ECE4` background and `#FDF7F2` document surfaces to reinforce the hand-crafted stationery feel.

## Shapes

The shape language balances soft, approachable curves with crisp editorial structure:
- **Cards:** `20px` border-radius
- **Input Fields:** `14px` border-radius
- **Modals & Dialogs:** `28px` border-radius
- **Buttons & Chips:** Full pill (`9999px` border-radius)

## Components

All icons across components use **Material Symbols Outlined** at weight `300` and `20px` size.

- **Buttons:**
  - Full pill shape (`9999px`), sentence-case `label-lg` typography.
  - **Primary:** `#882907` background with `#FFFFFF` text.
  - **Secondary:** Transparent or `#FFF8F5` background with a `1px solid` hairline border (`#8B716A` at 20% opacity) and `#201B16` text.
- **Status Chips:**
  - Full pill shape (`9999px`), `label-md` typography, `space-xs` vertical and `space-sm` horizontal padding.
  - Always display both the `20px` Material Symbol icon and the status word (`Confirmed`, `Unclear`, `Missing`) using their respective semantic background and text colors.
- **Cards:**
  - `#FFF8F5` background, `20px` border-radius, `1px solid` hairline border, and `space-lg` internal padding.
- **Paper Document Panes:**
  - `#FDF7F2` background with subtle paper grain, `20px` border-radius, and `space-xl` padding for comfortable reading of `Gelasio` client quotes.
- **Input Fields:**
  - `#FFF8F5` background, `14px` border-radius, `1px solid` hairline border, and `#201B16` text. Focus states use a `1px solid #882907` border.
- **Lists:**
  - Separated by `1px solid` hairline dividers (`#8B716A` at 20% opacity) with `space-md` vertical padding per row.
- **Checkboxes & Radio Buttons:**
  - `1px solid` hairline borders in `#8B716A` (40% opacity) when unselected; filled `#882907` with `#FFFFFF` indicator when selected.
- **Modals:**
  - `#FFF8F5` background, `28px` border-radius, soft `#D7C3B5` shadow, and `space-xl` internal padding.