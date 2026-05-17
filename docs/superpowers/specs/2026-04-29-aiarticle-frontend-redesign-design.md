# AiArticle Frontend Redesign — Design Spec

**Date**: 2026-04-29
**Topic**: Full frontend visual redesign in "Modern Digital Editorial" style
**Status**: Approved

## Overview

Full visual overhaul of the AiArticle Vue 3 frontend — 17 routes, all layout components, and the global design system. The direction is **modern digital editorial**: clean, refined, typography-forward, balancing tool efficiency with a warm creative atmosphere. References: Substack, Linear, Apple News.

---

## 1. Design System

### 1.1 Typography

| Tier | Font | Usage |
|------|------|-------|
| Display | `Noto Serif SC` (Source Han Serif) | Page titles, article titles, carousel headlines, stats numerals |
| Body | `Noto Sans SC` (Source Han Sans) | Body text, navigation, forms, labels, buttons |
| Mono | `JetBrains Mono` | Editor, code blocks (already in use) |

Font stack: `"Noto Serif SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

### 1.2 Color Palette

```
Background:  #FAF9F7  warm white (canvas)
Card:        #FFFFFF  pure white (floats on warm white)
Divider:     #EBE9E5  warm gray divider
Title:       #1A1A18  near-black with warm bias
Body:        #5C5A55  warm gray text
Hint:        #9E9C97  light warm gray

Primary:     User-selectable 12-color accent system (retained)
Default:     Changed from Indigo to deep blue #1E40AF
```

Dark mode: invert canvas + card, adjust contrast ratios accordingly.

### 1.3 Spacing

- Page section gap: `space-y-8`
- Card padding: `p-6` (standard), `p-8` (large)
- Content max-width: `max-w-6xl` (72rem)
- Page padding: `p-8 lg:p-10`

### 1.4 Rounded Corners

- Cards: `rounded-2xl` (16px)
- Buttons/inputs: `rounded-xl` (12px)
- Badges/tags: `rounded-full`

---

## 2. Layout & Navigation

### 2.1 Sidebar

- **Width**: collapsed 56px, expanded 220px
- **Brand area**: Logo + "AiArticle" in `Noto Serif SC`, slightly larger, tracked-out letter spacing
- **Section titles**: 11px, normal case, wider tracking, lighter color (`text-hint/70`)
- **Active state**: 3px left vertical bar (primary color) + bold text — replaces current solid background block
- **Hover state**: subtle bg change to warm gray
- **Background**: white card, 1px warm divider on right edge
- **Footer bar**: dark mode toggle, theme dots, extension status — all in one compact row, no extra chrome

### 2.2 Main Content Area

- No separate top navbar (sidebar provides all navigation)
- Each view manages its own title header
- Page transitions: fade + 8px slide, 0.25s duration
- Vertical padding increased for breathing room

### 2.3 Scrollbar

Current custom scrollbar styling kept, minor color adjustment to match warm palette.

---

## 3. Core Components

### 3.1 Cards

Three elevation levels, no visible border:

```
Level 1 (default):  bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]
Level 2 (promoted): bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]
Level 3 (hover):    bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)] translateY(-2px)
```

### 3.2 Buttons

| Type | Style |
|------|-------|
| Primary | Solid accent bg, white text, `rounded-xl`, `font-medium`, hover darken, active `scale-[0.98]` |
| Secondary | Warm gray bg (`bg-gray-100`), `rounded-xl`, hover darken |
| Ghost | Transparent, hover shows light warm bg, for icon buttons |
| Text link | Accent color + underline, hover removes underline (reversed convention) |

### 3.3 Inputs

Bottom-emphasis style:

```
Default:  bg-gray-50 rounded-xl border-0 ring-1 ring-inset ring-gray-200
Focus:    ring-2 ring-primary-500/30 bg-white
Text:     placeholder:text-gray-300
```

### 3.4 Tags & Badges

Capsule pills, 11px, medium weight:

```
Draft:     bg-amber-50 text-amber-700
Published: bg-emerald-50 text-emerald-700
Failed:    bg-red-50 text-red-700
Neutral:   bg-gray-100 text-gray-600
```

---

## 4. Page-Level Redesign

### 4.1 Dashboard (`Dashboard.vue`)

**Carousel**
- Height: `h-80` (from `h-64`)
- Style: editorial layout — large display-serif headline left, abstract graphic/illustration right
- Background: warm gray (#F3F1ED) instead of gradient
- Indicators: thin bars (`w-8 h-1`) replacing dots, magazine flip-page style
- Controls: remove left/right arrows, keep autoplay + swipe-friendly

**Stats**
- Layout: 3 stats cards + 1 vertical quick-action panel (breaks symmetry)
- Numerals: `Noto Serif SC`, large
- Labels: small sans-serif, hint color

**Recent Articles**
- Spacious list with date markers
- Status indicator: small colored dot + text (no filled badge)
- Empty state: warm, encouraging message

### 4.2 Writing Wizard (`WriteWizard.vue` + wizard steps)

**Stepper**
- Current design: solid block pills
- New design: progress line + nodes
  - Current step: solid primary fill circle + bold label
  - Completed step: primary outline circle + checkmark
  - Future step: light gray circle + light text
- Connectors: thin horizontal lines between nodes

**Content Area**
- Increased top/bottom padding inside step content
- Spacious, unhurried feel during the writing flow

**Bottom Nav**
- More breathing room between prev/next buttons
- Current step indicator text: "步骤 2 / 4" in hint color

### 4.3 Editor (`EditorPage.vue`)

**Title Input**
- Font: `Noto Serif SC`, `text-2xl`
- No visible border, just placeholder
- Prominent, inviting

**Toolbar**
- Compact, continuous button row with `w-px` separators
- Subtle warm gray background strip
- Sensitive word results: refined alert styling

**Editor Panels**
- Both textarea and preview: `bg-gray-50` + soft shadow, no visible border
- Rounded corners, smooth focus transition
- Scroll sync: kept as-is
- Auto-hide header: kept as-is

### 4.4 Hot Topics (`HotTopics.vue`)

**Rank Numbers**
- Top 3: large serif numerals (`text-lg`) in primary color
- 4+: regular sans-serif in hint color

**Item Cards**
- Increased vertical padding per item
- Source labels: desaturated pastel backgrounds (lower saturation than current)

**Skeleton Loading**
- Thin, refined shimmer bars (not chunky blocks)

### 4.5 Article List (`ArticleList.vue`)

**Grid View**
- Apply new card system (no border, soft shadow)
- Cards: `rounded-2xl`, hover lifts with shadow + translateY
- Status badges use the refined capsule style

**List View**
- Table header: lighter weight, wider tracking, hint color
- Rows: comfortable padding, subtle hover bg
- Delete button: ghost style, red on hover

### 4.6 Remaining Management Pages

`ModelManage`, `PlatformManage`, `StyleManage`, `PromptManage`, `StatsDashboard`, `ImageGallery`, `LyricsList`, `MusicList`, `WechatAccountManage`, `ArticleTypes`, `ArticleDetail`:

- Apply unified card/button/input/tag component styles
- Keep existing layouts and logic intact
- StatsDashboard: bump chart bar radius, use serif numerals for data displays

---

## 5. Motion & Micro-interactions

- **Page transitions**: fade + 8px vertical slide, 0.25s (already in place, kept)
- **Card hover**: shadow lift + `-translate-y-0.5`, 200ms ease
- **Button press**: `active:scale-[0.98]`, 100ms
- **Sidebar toggle**: smooth width transition, 300ms (already in place)
- **Carousel transitions**: fade crossfade, 400ms (already in place)
- **Loading skeletons**: refined shimmer animation, warm gray tones

No heavy animation libraries needed — CSS transitions cover all required motion.

---

## 6. Dark Mode

- Canvas: `#0F172A` → deep warm black
- Card: `#1E293B` → slate card
- Divider: `#334155`
- Title: `#F1F5F9`
- Body: `#94A3B8`
- Hint: `#64748B`
- Shadows replaced with lighter border-ring equivalents in dark mode
- Font weights slightly reduced to compensate for light-on-dark rendering

---

## 7. Theme System

12-color accent palette retained. Default changed from Indigo (`#4F46E5`) to a warmer deep blue.

Theme dots in sidebar footer: shown as a compact row of 6 tiny color circles, click to switch. Active theme gets a subtle ring.

---

## 8. Implementation Notes

### Files to modify

| File | Change |
|------|--------|
| `src/style.css` | New typography, color vars, card/button/input base styles |
| `src/App.vue` | Layout spacing adjustments |
| `src/components/layout/Sidebar.vue` | Redesigned sidebar |
| `src/components/layout/ExtensionBanner.vue` | Refined banner styling |
| `src/views/Dashboard.vue` | Editorial carousel, new stats layout |
| `src/views/WriteWizard.vue` | Stepper redesign, spacing |
| `src/views/EditorPage.vue` | Editorial editor styling |
| `src/views/HotTopics.vue` | Refined hot items list |
| `src/views/ArticleList.vue` | Card system, list view |
| `src/views/StatsDashboard.vue` | Chart refinement |
| `src/views/ArticleDetail.vue` | Prose styling |
| Remaining 9 views | Unified component styles |

### Order of implementation

1. `style.css` — global design tokens (fonts, colors, shadows, base components)
2. `Sidebar.vue` — navigation redesign
3. `App.vue` — layout adjustments
4. `Dashboard.vue` — highest-visibility page
5. `WriteWizard.vue` + wizard step components
6. `EditorPage.vue`
7. `HotTopics.vue`
8. `ArticleList.vue`
9. Remaining views
10. Polish pass — dark mode fine-tuning, responsive QA

### Constraints

- No new dependencies (no component libraries, no animation libraries)
- Keep existing Tailwind CSS v4 + CSS variable theme system
- Keep all existing functionality and route structure
- Keep the 12-color theme picker and dark mode toggle
- Vue 3 Composition API + TypeScript conventions maintained
