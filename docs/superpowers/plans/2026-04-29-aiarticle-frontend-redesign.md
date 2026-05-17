# AiArticle Frontend Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Full visual overhaul of the AiArticle Vue 3 frontend in "Modern Digital Editorial" style — typography-driven, warm minimal, refined shadows over borders.

**Architecture:** Layer 1 rewrites the global CSS design tokens (fonts, colors, shadows, base components). Layer 2 redesigns layout components (Sidebar, App). Layer 3 redesigns high-visibility pages (Dashboard, WriteWizard, Editor, HotTopics, ArticleList). Layer 4 applies unified styles to remaining 12 views. Layer 5 polishes dark mode and cross-page consistency.

**Tech Stack:** Vue 3 + TypeScript + Vite + Tailwind CSS v4 + CSS custom properties + lucide-vue-next icons

---

## File Map

| File | Role | Change Level |
|------|------|-------------|
| `src/style.css` | Global tokens, base components, prose, scrollbar | **Rewrite** |
| `src/App.vue` | Root layout, page transitions | Modify |
| `src/components/layout/Sidebar.vue` | Navigation sidebar | **Rewrite** |
| `src/components/layout/ExtensionBanner.vue` | Chrome extension banner | Modify |
| `src/components/layout/ThemePicker.vue` | Theme color picker | Modify |
| `src/views/Dashboard.vue` | Dashboard with carousel, stats, quick actions | **Rewrite** |
| `src/views/WriteWizard.vue` | Writing wizard container | Modify |
| `src/components/wizard/WizardSidebar.vue` | Wizard stepper | **Rewrite** |
| `src/components/wizard/StepTopic.vue` | Step 1: topic input | Modify |
| `src/views/EditorPage.vue` | Markdown editor + preview | Modify |
| `src/views/HotTopics.vue` | Hot topic discovery | Modify |
| `src/views/ArticleList.vue` | Article grid/list management | Modify |
| `src/views/StatsDashboard.vue` | Stats with charts | Modify |
| `src/views/ArticleDetail.vue` | Article detail/preview | Modify |
| `src/views/ModelManage.vue` | AI model management | Modify |
| `src/views/PlatformManage.vue` | Platform configuration | Modify |
| `src/views/StyleManage.vue` | Writing style management | Modify |
| `src/views/PromptManage.vue` | Prompt management | Modify |
| `src/views/ImageGallery.vue` | Image gallery | Modify |
| `src/views/LyricsList.vue` | Lyrics management | Modify |
| `src/views/MusicList.vue` | Music management | Modify |
| `src/views/WechatAccountManage.vue` | WeChat account config | Modify |
| `src/views/ArticleTypes.vue` | Article type management | Modify |

---

### Task 1: Global Design System — `style.css`

**Files:**
- Modify: `frontend/src/style.css` (rewrite)

This is the foundation. Every other task depends on it.

- [ ] **Step 1: Replace the entire style.css with the new design system**

```css
@import "tailwindcss";

/* ===== Tailwind v4 dark mode variant ===== */
@variant dark (&:where(.dark, .dark *));

/* ===== Google Fonts import via @import ===== */
/* Noto Serif SC (display) + Noto Sans SC (body) loaded via HTML <link> in index.html */

/* ===== Theme system: accent colors + semantic colors ===== */
@theme {
  /* Accent colors (theme picker) */
  --color-primary-50: var(--cp-50, #EFF6FF);
  --color-primary-100: var(--cp-100, #DBEAFE);
  --color-primary-200: var(--cp-200, #BFDBFE);
  --color-primary-300: var(--cp-300, #93C5FD);
  --color-primary-400: var(--cp-400, #60A5FA);
  --color-primary-500: var(--cp-500, #3B82F6);
  --color-primary-600: var(--cp-600, #2563EB);
  --color-primary-700: var(--cp-700, #1D4ED8);
  --color-primary-800: var(--cp-800, #1E40AF);
  --color-primary-900: var(--cp-900, #1E3A8A);

  /* Semantic surface colors */
  --color-card: var(--cv-card, #FFFFFF);
  --color-canvas: var(--cv-canvas, #FAF9F7);
  --color-divider: var(--cv-divider, #EBE9E5);
  --color-title: var(--cv-title, #1A1A18);
  --color-body: var(--cv-body, #5C5A55);
  --color-hint: var(--cv-hint, #9E9C97);
}

/* ===== Light mode (default) ===== */
:root {
  --cv-card: #FFFFFF;
  --cv-canvas: #FAF9F7;
  --cv-divider: #EBE9E5;
  --cv-title: #1A1A18;
  --cv-body: #5C5A55;
  --cv-hint: #9E9C97;
}

/* ===== Dark mode overrides ===== */
.dark {
  --cv-card: #1E293B;
  --cv-canvas: #111827;
  --cv-divider: #334155;
  --cv-title: #F1F5F9;
  --cv-body: #94A3B8;
  --cv-hint: #64748B;
  color-scheme: dark;
}

/* ===== Base styles ===== */
body {
  margin: 0;
  font-family: "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  background: var(--cv-canvas);
  color: var(--cv-title);
}

/* ===== Display font utility ===== */
.font-display {
  font-family: "Noto Serif SC", "Noto Sans SC", serif;
}

/* ===== Scrollbar ===== */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #d6d3d1; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #a8a29e; }
.dark ::-webkit-scrollbar-thumb { background: #475569; }
.dark ::-webkit-scrollbar-thumb:hover { background: #64748b; }

/* ===== Card base styles ===== */
.card {
  background: var(--cv-card);
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.card-hover:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}
.card-raised {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* ===== Button base refinements ===== */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border-radius: 0.75rem;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s ease;
}
.btn:active {
  transform: scale(0.98);
}
.btn-primary {
  background: var(--cp-600, #2563EB);
  color: #fff;
}
.btn-primary:hover {
  background: var(--cp-700, #1D4ED8);
}
.btn-primary:disabled {
  opacity: 0.4;
}
.btn-secondary {
  background: #f5f5f4;
  color: var(--cv-body);
}
.btn-secondary:hover {
  background: #e7e5e4;
}
.btn-ghost {
  color: var(--cv-hint);
}
.btn-ghost:hover {
  background: #f5f5f4;
  color: var(--cv-body);
}

/* ===== Input base refinements ===== */
.input {
  width: 100%;
  border-radius: 0.75rem;
  border: 0;
  background: #fafaf9;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  box-shadow: 0 0 0 1px inset #e7e5e4;
  outline: none;
  transition: box-shadow 0.15s ease, background 0.15s ease;
}
.input:focus {
  background: #fff;
  box-shadow: 0 0 0 2px inset var(--cp-500, #3B82F6);
}
.input::placeholder {
  color: #d6d3d1;
}
.dark .input {
  background: #1e293b;
  box-shadow: 0 0 0 1px inset #334155;
}
.dark .input:focus {
  background: #1e293b;
  box-shadow: 0 0 0 2px inset var(--cp-500, #3B82F6);
}

/* ===== Tag/badge base ===== */
.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  border-radius: 9999px;
  padding: 0.125rem 0.625rem;
  font-size: 0.688rem;
  font-weight: 600;
}
.tag-amber { background: #fffbeb; color: #b45309; }
.tag-emerald { background: #ecfdf5; color: #047857; }
.tag-red { background: #fef2f2; color: #b91c1c; }
.tag-neutral { background: #f5f5f4; color: #57534e; }
.dark .tag-amber { background: #451a03; color: #fcd34d; }
.dark .tag-emerald { background: #022c22; color: #6ee7b7; }
.dark .tag-red { background: #450a0a; color: #fca5a5; }
.dark .tag-neutral { background: #1c1917; color: #a8a29e; }

/* ===== Sidebar active indicator ===== */
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  border-radius: 0.625rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--cv-hint);
  transition: all 0.15s ease;
}
.nav-item:hover {
  background: #faf9f7;
  color: var(--cv-title);
}
.nav-item.active {
  color: var(--cp-700, #1D4ED8);
  font-weight: 600;
}
.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 1.25rem;
  border-radius: 9999px;
  background: var(--cp-600, #2563EB);
}

/* ===== Typewriter cursor ===== */
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
.typewriter-cursor::after {
  content: '|';
  animation: blink 1s step-end infinite;
  color: var(--cp-600, #2563EB);
}

/* ===== Prose preview ===== */
.prose-preview {
  max-width: 720px; margin: 0 auto; line-height: 1.8; color: #44403c;
  font-family: "Noto Serif SC", "Noto Sans SC", serif;
}
.dark .prose-preview { color: #cbd5e1; }
.prose-preview h1 { font-family: "Noto Serif SC", serif; font-size: 1.75em; font-weight: 700; margin: 0.8em 0 0.4em; color: #1A1A18; }
.prose-preview h2 { font-family: "Noto Serif SC", serif; font-size: 1.375em; font-weight: 600; margin: 0.8em 0 0.4em; color: #1A1A18; }
.prose-preview h3 { font-family: "Noto Serif SC", serif; font-size: 1.125em; font-weight: 600; margin: 0.6em 0 0.3em; color: #1A1A18; }
.dark .prose-preview h1, .dark .prose-preview h2, .dark .prose-preview h3 { color: #f1f5f9; }
.prose-preview p { margin: 0 0 1.25em; }
.prose-preview pre { background: #1c1917; color: #e2e8f0; padding: 1.25em; border-radius: 12px; overflow-x: auto; margin: 1.25em 0; }
.prose-preview code { font-family: 'JetBrains Mono', monospace; font-size: 0.9em; }
.prose-preview blockquote { border-left: 3px solid #d6d3d1; padding-left: 1em; margin: 1.25em 0; color: #78716c; font-style: italic; }
.dark .prose-preview blockquote { border-color: #475569; color: #94a3b8; }
.prose-preview img { max-width: 100%; border-radius: 12px; margin: 1.25em 0; }
.prose-preview table { width: 100%; border-collapse: collapse; margin: 1.25em 0; }
.prose-preview th, .prose-preview td { border: 1px solid #e7e5e4; padding: 0.625em; text-align: left; }
.dark .prose-preview th, .dark .prose-preview td { border-color: #475569; }
.prose-preview th { background: #faf9f7; font-weight: 600; color: #44403c; }
.dark .prose-preview th { background: #1e293b; color: #cbd5e1; }
.prose-preview ul, .prose-preview ol { margin: 0.5em 0; padding-left: 1.5em; }
.prose-preview li { margin-bottom: 0.25em; }
.prose-preview hr { border: none; border-top: 1px solid #e7e5e4; margin: 1.5em 0; }
.dark .prose-preview hr { border-color: #475569; }
.prose-preview a { color: var(--cp-600, #2563EB); text-decoration: underline; }

/* ===== Skeleton loading ===== */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.skeleton {
  background: linear-gradient(90deg, #f5f5f4 25%, #e7e5e4 50%, #f5f5f4 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 0.625rem;
}
.dark .skeleton {
  background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
  background-size: 200% 100%;
}

/* ===== Accent theme palettes ===== */
:root, [data-theme="blue"] {
  --cp-50: #EFF6FF; --cp-100: #DBEAFE; --cp-200: #BFDBFE;
  --cp-300: #93C5FD; --cp-400: #60A5FA; --cp-500: #3B82F6;
  --cp-600: #2563EB; --cp-700: #1D4ED8; --cp-800: #1E40AF; --cp-900: #1E3A8A;
}
[data-theme="indigo"] {
  --cp-50: #EEF2FF; --cp-100: #E0E7FF; --cp-200: #C7D2FE;
  --cp-300: #A5B4FC; --cp-400: #818CF8; --cp-500: #6366F1;
  --cp-600: #4F46E5; --cp-700: #4338CA; --cp-800: #3730A3; --cp-900: #312E81;
}
[data-theme="teal"] {
  --cp-50: #F0FDFA; --cp-100: #CCFBF1; --cp-200: #99F6E4;
  --cp-300: #5EEAD4; --cp-400: #2DD4BF; --cp-500: #14B8A6;
  --cp-600: #0D9488; --cp-700: #0F766E; --cp-800: #115E59; --cp-900: #134E4A;
}
[data-theme="emerald"] {
  --cp-50: #ECFDF5; --cp-100: #D1FAE5; --cp-200: #A7F3D0;
  --cp-300: #6EE7B7; --cp-400: #34D399; --cp-500: #10B981;
  --cp-600: #059669; --cp-700: #047857; --cp-800: #065F46; --cp-900: #064E3B;
}
[data-theme="rose"] {
  --cp-50: #FFF1F2; --cp-100: #FFE4E6; --cp-200: #FECDD3;
  --cp-300: #FDA4AF; --cp-400: #FB7185; --cp-500: #F43F5E;
  --cp-600: #E11D48; --cp-700: #BE123C; --cp-800: #9F1239; --cp-900: #881337;
}
[data-theme="violet"] {
  --cp-50: #F5F3FF; --cp-100: #EDE9FE; --cp-200: #DDD6FE;
  --cp-300: #C4B5FD; --cp-400: #A78BFA; --cp-500: #8B5CF6;
  --cp-600: #7C3AED; --cp-700: #6D28D9; --cp-800: #5B21B6; --cp-900: #4C1D95;
}
[data-theme="orange"] {
  --cp-50: #FFF7ED; --cp-100: #FFEDD5; --cp-200: #FED7AA;
  --cp-300: #FDBA74; --cp-400: #FB923C; --cp-500: #F97316;
  --cp-600: #EA580C; --cp-700: #C2410C; --cp-800: #9A3412; --cp-900: #7C2D12;
}
[data-theme="amber"] {
  --cp-50: #FFFBEB; --cp-100: #FEF3C7; --cp-200: #FDE68A;
  --cp-300: #FCD34D; --cp-400: #FBBF24; --cp-500: #F59E0B;
  --cp-600: #D97706; --cp-700: #B45309; --cp-800: #92400E; --cp-900: #78350F;
}
[data-theme="pink"] {
  --cp-50: #FDF2F8; --cp-100: #FCE7F3; --cp-200: #FBCFE8;
  --cp-300: #F9A8D4; --cp-400: #F472B6; --cp-500: #EC4899;
  --cp-600: #DB2777; --cp-700: #BE185D; --cp-800: #9D174D; --cp-900: #831843;
}
[data-theme="cyan"] {
  --cp-50: #ECFEFF; --cp-100: #CFFAFE; --cp-200: #A5F3FC;
  --cp-300: #67E8F9; --cp-400: #22D3EE; --cp-500: #06B6D4;
  --cp-600: #0891B2; --cp-700: #0E7490; --cp-800: #155E75; --cp-900: #164E63;
}
[data-theme="stone"] {
  --cp-50: #FAFAF9; --cp-100: #F5F5F4; --cp-200: #E7E5E4;
  --cp-300: #D6D3D1; --cp-400: #A8A29E; --cp-500: #78716C;
  --cp-600: #57534E; --cp-700: #44403C; --cp-800: #292524; --cp-900: #1C1917;
}
[data-theme="purple"] {
  --cp-50: #FAF5FF; --cp-100: #F3E8FF; --cp-200: #E9D5FF;
  --cp-300: #D8B4FE; --cp-400: #C084FC; --cp-500: #A855F7;
  --cp-600: #9333EA; --cp-700: #7E22CE; --cp-800: #6B21A8; --cp-900: #581C87;
}
```

- [ ] **Step 2: Add Google Fonts link to index.html**

Read `frontend/index.html` first, then add the font preload links inside `<head>`.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Serif+SC:wght@600;700&display=swap" rel="stylesheet">
```

- [ ] **Step 3: Verify dev server compiles**

```bash
cd frontend && npm run dev &
sleep 5
# Check for CSS errors in output
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/style.css frontend/index.html
git commit -m "style: rewrite global design system — editorial typography, warm palette, card/button/input base styles"
```

---

### Task 2: Sidebar Redesign

**Files:**
- Modify: `frontend/src/components/layout/Sidebar.vue` (rewrite)

Replaces the current sidebar with editorial-style navigation: left-bar active indicator, refined spacing, warm colors.

- [ ] **Step 1: Replace Sidebar.vue template and style**

Key changes in the template:
- Brand name in `font-display` with wider tracking
- Section titles: `text-[11px] font-medium tracking-wider text-hint/60` (not all-caps)
- Nav items use the `.nav-item` CSS class from style.css with `:class` for active state
- Footer: compact single row, no extra chrome

Replace the `<template>` block:

```html
<template>
  <aside
    class="fixed inset-y-0 left-0 z-30 flex flex-col border-r border-divider bg-card transition-all duration-300 overflow-hidden"
    :class="collapsed ? 'w-14' : 'w-[220px]'"
  >
    <!-- Brand -->
    <div
      class="flex items-center h-14 border-b border-divider cursor-pointer select-none flex-shrink-0 gap-2.5 transition-all duration-300"
      :class="collapsed ? 'px-3' : 'px-5'"
      @click="app.toggleSidebar()"
      title="点击切换菜单"
    >
      <div class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white shadow-sm">AI</div>
      <span class="font-display text-sm font-bold text-title whitespace-nowrap tracking-wide transition-opacity duration-300" :class="collapsed ? 'opacity-0 invisible absolute' : ''">AiArticle</span>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-3 py-3">
      <div v-for="section in navSections" :key="section.title" class="mb-4">
        <p class="mb-0.5 px-2 text-[11px] font-medium tracking-wider text-hint/60 whitespace-nowrap transition-opacity duration-300" :class="{ 'opacity-0': collapsed }">
          {{ section.title }}
        </p>
        <div class="space-y-0.5">
          <router-link
            v-for="item in section.items"
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="isActive(item.path, item.exact) ? 'active' : ''"
          >
            <component
              :is="item.icon"
              class="h-4 w-4 flex-shrink-0"
            />
            <span class="truncate transition-opacity duration-300" :class="{ 'opacity-0 invisible absolute': collapsed }">{{ item.label }}</span>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Footer -->
    <div class="border-t border-divider px-3 py-3">
      <div class="flex items-center justify-between">
        <span class="inline-flex items-center gap-1" :title="app.extensionInstalled ? '扩展已连接' : '扩展未安装'">
          <Puzzle class="h-3 w-3" :class="app.extensionInstalled ? 'text-emerald-500' : 'text-amber-500'" />
          <span class="h-1.5 w-1.5 rounded-full" :class="app.extensionInstalled ? 'bg-emerald-500' : 'bg-amber-500'" />
        </span>

        <button
          class="rounded-md p-1 text-body hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          @click="app.toggleDarkMode()"
          :title="app.darkMode ? '切换亮色模式' : '切换暗色模式'"
        >
          <Moon v-if="app.darkMode" class="h-3.5 w-3.5" />
          <Sun v-else class="h-3.5 w-3.5" />
        </button>

        <div class="flex items-center gap-1">
          <button
            v-for="t in themes.slice(0, 6)"
            :key="t.id"
            class="h-2.5 w-2.5 rounded-full transition-all hover:scale-125"
            :class="app.theme === t.id ? 'ring-1 ring-offset-1 ring-gray-400 dark:ring-gray-500' : ''"
            :style="{ backgroundColor: t.color }"
            :title="t.id"
            @click="app.setTheme(t.id)"
          />
        </div>
      </div>
    </div>
  </aside>
</template>
```

- [ ] **Step 2: Update the default theme in the store**

Change `frontend/src/stores/app.ts` line 5: default theme from `'indigo'` to `'blue'`.

```typescript
const theme = ref(localStorage.getItem('aiarticle-theme') || 'blue')
```

- [ ] **Step 3: Verify and commit**

```bash
git add frontend/src/components/layout/Sidebar.vue frontend/src/stores/app.ts
git commit -m "style: redesign sidebar — editorial nav with left-bar active indicator, serif brand, warm footer"
```

---

### Task 3: App Layout & Extension Banner

**Files:**
- Modify: `frontend/src/App.vue`
- Modify: `frontend/src/components/layout/ExtensionBanner.vue`

- [ ] **Step 1: Update App.vue spacing**

In `App.vue`, change the main content area padding:

```html
<main class="flex-1 overflow-hidden">
  <div class="h-full overflow-y-auto mx-auto max-w-6xl p-8 lg:p-10">
```

- [ ] **Step 2: Update ExtensionBanner.vue styling**

Replace the banner template with a warmer, editorial style:

```html
<template>
  <div class="flex items-center gap-3 bg-amber-50/80 dark:bg-amber-900/20 px-5 py-3 border-b border-amber-100 dark:border-amber-800/50 backdrop-blur-sm">
    <Puzzle class="h-4 w-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
    <span class="text-sm text-amber-800 dark:text-amber-300">
      发布功能需要安装 Chrome 扩展。前往 <code class="rounded-md bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 text-xs font-medium">chrome://extensions</code> → 开启「开发者模式」→ 「加载已解压的扩展程序」→ 选择 <code class="rounded-md bg-amber-100 dark:bg-amber-900/40 px-1.5 py-0.5 text-xs font-medium">chrome-extension/dist/</code> 目录
    </span>
  </div>
</template>
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/App.vue frontend/src/components/layout/ExtensionBanner.vue
git commit -m "style: increase content spacing, refine extension banner with warm editorial style"
```

---

### Task 4: Dashboard Redesign

**Files:**
- Modify: `frontend/src/views/Dashboard.vue` (rewrite template)

Full editorial redesign of the carousel, stats, and recent articles sections.

- [ ] **Step 1: Rewrite carousel section**

Replace the carousel `<div>` (lines 82-125) with an editorial layout:

```html
<!-- Carousel — editorial style -->
<div class="relative overflow-hidden rounded-2xl bg-[#F3F1ED] dark:bg-slate-800 mb-8">
  <div class="relative h-80">
    <transition name="carousel" mode="out-in">
      <div :key="currentSlide" class="absolute inset-0 flex items-center px-12 lg:px-16">
        <div class="max-w-xl">
          <div class="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 dark:bg-white/10 backdrop-blur">
            <component :is="carouselSlides[currentSlide].icon" class="h-5 w-5 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 class="mb-3 font-display text-3xl font-bold text-title tracking-tight">{{ carouselSlides[currentSlide].title }}</h2>
          <p class="mb-6 text-base text-body leading-relaxed">{{ carouselSlides[currentSlide].subtitle }}</p>
          <button
            class="inline-flex items-center gap-2 rounded-xl bg-card px-5 py-2.5 text-sm font-medium text-title shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
            @click="router.push(carouselSlides[currentSlide].actionPath)"
          >
            {{ carouselSlides[currentSlide].action }}
            <span class="text-hint">→</span>
          </button>
        </div>
      </div>
    </transition>
  </div>

  <!-- Indicators — thin bars -->
  <div class="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5">
    <button
      v-for="(_, i) in carouselSlides"
      :key="i"
      class="h-1 rounded-full transition-all duration-300"
      :class="i === currentSlide ? 'w-8 bg-title dark:bg-white' : 'w-4 bg-gray-300 dark:bg-gray-600'"
      @click="goSlide(i)"
    />
  </div>
</div>
```

Also remove the `prevSlide`/`nextSlide` button markup (lines 108-113) and the old dots (lines 116-124).

- [ ] **Step 2: Rewrite stats section**

Replace the 4-column grid (lines 128-145) with 3 stats cards + 1 vertical quick-action panel:

```html
<!-- Stats + Quick Actions -->
<div class="grid grid-cols-4 gap-5 mb-8">
  <div class="card p-5">
    <p class="mb-1 text-xs font-medium text-hint tracking-wide">总文章数</p>
    <p class="font-display text-3xl font-bold text-title">{{ stats.totalArticles }}</p>
  </div>
  <div class="card p-5">
    <p class="mb-1 text-xs font-medium text-hint tracking-wide">今日生成</p>
    <p class="font-display text-3xl font-bold text-title">{{ stats.todayGenerated }}</p>
  </div>
  <div class="card p-5">
    <p class="mb-1 text-xs font-medium text-hint tracking-wide">发布成功率</p>
    <p class="font-display text-3xl font-bold text-emerald-600">{{ stats.publishSuccessRate }}%</p>
  </div>
  <!-- Quick actions panel -->
  <div class="card p-5 flex flex-col justify-center gap-2">
    <button
      class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
      @click="router.push('/write')"
    >
      <PenLine class="h-4 w-4" /> AI 智能写作
    </button>
    <button
      class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      @click="router.push('/editor')"
    >
      <FileText class="h-4 w-4" /> 文章编辑器
    </button>
    <button
      class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
      @click="router.push('/hot')"
    >
      <Flame class="h-4 w-4" /> 热点广场
    </button>
  </div>
</div>
```

- [ ] **Step 3: Rewrite recent articles section**

Replace the quick actions + recent articles 3-col grid (lines 148-225) with a full-width recent articles list:

```html
<!-- Recent articles -->
<div class="card p-6">
  <div class="mb-5 flex items-center justify-between">
    <h2 class="font-display text-lg font-semibold text-title">最近文章</h2>
    <router-link to="/articles" class="text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors">查看全部 →</router-link>
  </div>
  <div v-if="loading" class="space-y-3">
    <div v-for="i in 3" :key="i" class="skeleton h-14" />
  </div>
  <div v-else-if="recentArticles.length" class="divide-y divide-divider">
    <router-link
      v-for="a in recentArticles"
      :key="a.id"
      :to="`/articles/${a.id}`"
      class="flex items-center justify-between px-2 py-3.5 rounded-lg transition-colors hover:bg-canvas/70"
    >
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-title">{{ a.title }}</p>
        <p class="mt-0.5 text-xs text-hint">{{ new Date(a.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) }}</p>
      </div>
      <span class="ml-4 flex-shrink-0 tag" :class="a.status === 'published' ? 'tag-emerald' : a.status === 'failed' ? 'tag-red' : 'tag-amber'">
        {{ a.status === 'published' ? '已发布' : a.status === 'failed' ? '失败' : '草稿' }}
      </span>
    </router-link>
  </div>
  <div v-else class="flex flex-col items-center py-12 text-center">
    <FileText class="mb-3 h-10 w-10 text-gray-200 dark:text-gray-700" />
    <p class="text-sm text-hint">还没有文章，开始创作你的第一篇吧</p>
  </div>
</div>
```

Also remove the old quick actions section (the `col-span-1` div at lines 150-190) entirely — they're now part of the stats row.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/views/Dashboard.vue
git commit -m "style: redesign dashboard — editorial carousel, serif stats numerals, refined article list"
```

---

### Task 5: Writing Wizard Redesign

**Files:**
- Modify: `frontend/src/components/wizard/WizardSidebar.vue` (rewrite)
- Modify: `frontend/src/views/WriteWizard.vue` (spacing only)
- Modify: `frontend/src/components/wizard/StepTopic.vue` (minor refinements)

- [ ] **Step 1: Rewrite WizardSidebar.vue — progress-line stepper**

Replace the entire template with a line-based stepper:

```html
<template>
  <div class="flex items-center justify-center">
    <div class="inline-flex items-center">
      <template v-for="(step, idx) in WIZARD_STEPS" :key="step.id">
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
          :class="[
            wizard.currentStep.id === step.id
              ? 'text-primary-700 dark:text-primary-300'
              : wizard.completedSteps.has(step.id)
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-gray-400 dark:text-gray-600',
            wizard.completedSteps.has(step.id) ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : 'cursor-default',
          ]"
          @click="wizard.completedSteps.has(step.id) ? wizard.goToStep(idx) : undefined"
          :title="step.description"
        >
          <span
            class="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-all"
            :class="[
              wizard.currentStep.id === step.id
                ? 'bg-primary-600 text-white shadow-sm'
                : wizard.completedSteps.has(step.id)
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400',
            ]"
          >
            <Check v-if="wizard.completedSteps.has(step.id)" class="h-3 w-3" />
            <template v-else>{{ idx + 1 }}</template>
          </span>
          <span>{{ step.title }}</span>
        </button>
        <span v-if="idx < WIZARD_STEPS.length - 1" class="h-px w-6 bg-gray-200 dark:bg-gray-700 flex-shrink-0 mx-1" />
      </template>
    </div>
  </div>
</template>
```

- [ ] **Step 2: Update WriteWizard.vue spacing**

Change the container classes:
- Header: `px-8 pt-6 pb-4` instead of `px-6 pt-5 pb-4`
- Content: `p-8` instead of `p-6`
- Footer: use `px-8 py-4` and replace bottom nav buttons to use `.btn` classes:

```html
<button
  v-if="!wizard.isFirstStep"
  class="btn btn-secondary"
  @click="wizard.prevStep()"
>
  上一步
</button>
<button
  v-if="!wizard.isLastStep"
  class="btn btn-primary"
  :disabled="!wizard.canGoNext()"
  @click="wizard.nextStep()"
>
  下一步
</button>
```

- [ ] **Step 3: Refine StepTopic.vue inputs**

Update input and select classes: replace `class="w-full rounded-xl border border-gray-300 ..."` patterns with `class="input"`. Replace the primary button with `class="btn btn-primary"`. Update hot topic item cards to use `card` and `card-hover` classes.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/wizard/WizardSidebar.vue frontend/src/views/WriteWizard.vue frontend/src/components/wizard/StepTopic.vue
git commit -m "style: redesign wizard stepper as progress line, refine step spacing and inputs"
```

---

### Task 6: Editor Redesign

**Files:**
- Modify: `frontend/src/views/EditorPage.vue`

- [ ] **Step 1: Update title input**

Change the title input (line ~191) to use serif font at larger size:

```html
<input
  v-model="title"
  type="text"
  placeholder="文章标题..."
  class="font-display text-2xl font-bold border-none outline-none bg-transparent flex-1 placeholder:text-gray-300 dark:placeholder:text-gray-600 text-title"
/>
```

- [ ] **Step 2: Update toolbar**

Replace the toolbar (lines 213-244) with a cleaner continuous row:

```html
<div class="flex items-center gap-0.5 mb-2 px-2 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex-shrink-0 border border-divider">
  <button class="btn-ghost rounded-lg p-1.5" title="粗体" @click="insertAtCursor('**粗体**')"><Bold class="h-3.5 w-3.5" /></button>
  <button class="btn-ghost rounded-lg p-1.5" title="斜体" @click="insertAtCursor('*斜体*')"><Italic class="h-3.5 w-3.5" /></button>
  <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
  <button class="btn-ghost rounded-lg p-1.5" title="标题" @click="insertAtCursor('\n## 标题\n')"><Heading1 class="h-3.5 w-3.5" /></button>
  <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
  <button class="btn-ghost rounded-lg p-1.5" title="列表" @click="insertAtCursor('\n- 列表项')"><List class="h-3.5 w-3.5" /></button>
  <button class="btn-ghost rounded-lg p-1.5" title="引用" @click="insertAtCursor('\n> 引用文字\n')"><Quote class="h-3.5 w-3.5" /></button>
  <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
  <button class="btn-ghost rounded-lg p-1.5" title="代码块" @click="insertAtCursor('\n```\n// code\n```\n')"><Code2 class="h-3.5 w-3.5" /></button>
  <button class="btn-ghost rounded-lg p-1.5" title="链接" @click="insertAtCursor('[链接文字](https://)')"><Link2 class="h-3.5 w-3.5" /></button>
  <span class="flex-1" />
  <button
    class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors flex items-center gap-1"
    :class="sensitiveMatches.length ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10'"
    :disabled="checkingSensitive"
    title="敏感词检查"
    @click="checkSensitive"
  >
    <ShieldAlert class="h-3.5 w-3.5" />
    {{ checkingSensitive ? '检查中...' : '敏感词' }}
  </button>
  <button
    v-if="sensitiveMatches.length"
    class="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 transition-colors flex items-center gap-1"
    :disabled="fixingSensitive"
    @click="autoFix"
  >
    <Wand2 class="h-3.5 w-3.5" />
    {{ fixingSensitive ? '修复中...' : 'AI 修复' }}
  </button>
</div>
```

- [ ] **Step 3: Update editor panels**

Change both textarea and preview panels from `border border-divider` to softer styling:

Textarea:
```html
<textarea
  ref="editorRef"
  v-model="content"
  class="flex-1 w-full rounded-2xl bg-gray-50 dark:bg-gray-900/50 p-6 font-mono text-sm leading-relaxed resize-none focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
  placeholder="开始写作..."
  @scroll="syncScroll('editor'); onEditorScroll()"
/>
```

Preview panel:
```html
<div class="flex-1 min-h-0 overflow-hidden rounded-2xl bg-white dark:bg-gray-900/50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
  <div ref="previewRef" class="h-full overflow-y-auto p-8" @scroll="syncScroll('preview')">
    <div class="prose-preview" v-html="renderedHtml" />
  </div>
</div>
```

- [ ] **Step 4: Update save/publish buttons**

```html
<button class="btn btn-secondary" @click="saveToServer">
  <Save class="h-4 w-4" />保存
</button>
<button class="btn btn-primary" @click="saveToServer(); articleId ? router.push(`/articles/${articleId}`) : undefined">
  <Send class="h-4 w-4" />发布
</button>
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/views/EditorPage.vue
git commit -m "style: redesign editor — serif title, softer panels, refined toolbar with ghost buttons"
```

---

### Task 7: Hot Topics Redesign

**Files:**
- Modify: `frontend/src/views/HotTopics.vue`

- [ ] **Step 1: Update header area**

Replace the header (lines 100-122) spacing to `mb-8`. Update source tabs to use softer styling:

```html
<button
  v-for="s in sources"
  :key="s"
  class="rounded-lg px-4 py-2 text-sm font-medium transition-all"
  :class="activeSource === s ? 'bg-primary-600 text-white shadow-sm' : 'text-body hover:bg-gray-100 dark:hover:bg-gray-800'"
  @click="activeSource = s; fetchHotData()"
>
  {{ s }}
</button>
```

- [ ] **Step 2: Update rank numbers and hot items**

Replace the rank number span (lines 157-163) with serif styling for top 3:

```html
<span
  class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg font-bold"
  :class="idx < 3 ? 'font-display text-lg text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'text-sm text-hint bg-gray-50 dark:bg-gray-800'"
>
  {{ idx + 1 }}
</span>
```

Update hot item cards:
```html
<div
  v-for="(item, idx) in filteredItems"
  :key="item.id"
  class="flex items-center gap-4 card p-4 card-hover"
>
```

- [ ] **Step 3: Update skeletons and commit**

Replace `animate-pulse rounded-xl bg-gray-100` with `skeleton h-16`.

```bash
git add frontend/src/views/HotTopics.vue
git commit -m "style: refine hot topics — serif rank numerals, softer source tags, editorial spacing"
```

---

### Task 8: Article List Redesign

**Files:**
- Modify: `frontend/src/views/ArticleList.vue`

- [ ] **Step 1: Update stats bar cards**

Replace the 4-column stats grid (lines 89-106) — apply `.card` class, use `font-display` for numerals:

```html
<div class="card p-4">
  <div class="flex items-center gap-2 mb-1"><FileText class="h-4 w-4 text-hint" /><span class="text-xs text-hint">全部</span></div>
  <p class="font-display text-2xl font-bold text-title">{{ stats.total }}</p>
</div>
<!-- same pattern for drafts, published, tokens -->
```

- [ ] **Step 2: Update grid view cards**

Replace card classes (lines 130-132):
```html
<div
  v-for="a in filteredArticles"
  :key="a.id"
  class="group card p-5 card-hover cursor-pointer relative"
  @click="router.push(`/articles/${a.id}`)"
>
```

Replace status badges with tag classes:
```html
<span class="tag" :class="a.status === 'draft' ? 'tag-amber' : a.status === 'published' ? 'tag-emerald' : 'tag-red'">
  {{ statusLabels[a.status] || a.status }}
</span>
```

- [ ] **Step 3: Update list view table**

Table header: `text-[11px] font-medium text-hint tracking-wider`. Row hover: `hover:bg-canvas/50`.

Replace filter inputs: `class="input"` for search, `class="rounded-xl border-0 ring-1 ring-inset ring-gray-200 ..."` for select.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/views/ArticleList.vue
git commit -m "style: refine article list — editorial cards, serif stat numerals, unified tag system"
```

---

### Task 9: Stats Dashboard & Remaining Views

**Files:**
- Modify: `frontend/src/views/StatsDashboard.vue`
- Modify: `frontend/src/views/ArticleDetail.vue`
- Modify: `frontend/src/views/ModelManage.vue`
- Modify: `frontend/src/views/PlatformManage.vue`
- Modify: `frontend/src/views/StyleManage.vue`
- Modify: `frontend/src/views/PromptManage.vue`
- Modify: `frontend/src/views/ImageGallery.vue`
- Modify: `frontend/src/views/LyricsList.vue`
- Modify: `frontend/src/views/MusicList.vue`
- Modify: `frontend/src/views/WechatAccountManage.vue`
- Modify: `frontend/src/views/ArticleTypes.vue`
- Modify: `frontend/src/components/layout/ThemePicker.vue`

Unified style application — apply the same patterns across all remaining views.

- [ ] **Step 1: StatsDashboard.vue**

Apply `.card` to stat cards, `font-display` to numerals, `card` to chart containers:

```html
<!-- Stat cards -->
<div class="card p-5">
  <div class="flex items-center gap-2 mb-1"><FileText class="h-4 w-4 text-blue-500" /><span class="text-xs text-hint font-medium">总文章</span></div>
  <p class="font-display text-2xl font-bold text-title">{{ stats.totalArticles }}</p>
</div>

<!-- Chart containers -->
<div class="card p-6">...</div>
```

- [ ] **Step 2: ArticleDetail.vue**

Update prose container: apply `font-display` to title, ensure prose-preview styling renders correctly.

- [ ] **Step 3: ModelManage.vue, PlatformManage.vue, StyleManage.vue, PromptManage.vue**

For each:
- Page header: `font-display text-2xl font-bold text-title`
- Cards: replace `rounded-xl bg-card border border-divider shadow-sm` with `card`
- Buttons: replace primary buttons with `btn btn-primary`, secondary with `btn btn-secondary`
- Inputs: replace `rounded-lg border border-gray-300 ... focus:border-primary-500` with `input` class
- Tags: replace inline status badges with `tag tag-{color}` classes
- Modals/dialogs: `card card-raised p-6`, backdrop with `bg-black/20`

- [ ] **Step 4: ImageGallery.vue, LyricsList.vue, MusicList.vue, ArticleTypes.vue, WechatAccountManage.vue**

Same pattern as Step 3: card/button/input/tag unification.

- [ ] **Step 5: ThemePicker.vue**

Refine popover styling:
```html
<div
  v-if="open"
  class="absolute right-0 top-10 z-50 w-60 card-raised p-4 rounded-2xl"
>
  <h3 class="mb-3 text-xs font-semibold text-title tracking-wide">主题色</h3>
  ...
</div>
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/views/StatsDashboard.vue frontend/src/views/ArticleDetail.vue frontend/src/views/ModelManage.vue frontend/src/views/PlatformManage.vue frontend/src/views/StyleManage.vue frontend/src/views/PromptManage.vue frontend/src/views/ImageGallery.vue frontend/src/views/LyricsList.vue frontend/src/views/MusicList.vue frontend/src/views/WechatAccountManage.vue frontend/src/views/ArticleTypes.vue frontend/src/components/layout/ThemePicker.vue
git commit -m "style: apply editorial design system to all remaining views and theme picker"
```

---

### Task 10: Dark Mode Polish & Final QA

**Files:**
- Modify: `frontend/src/style.css` (dark mode tweaks if needed)
- Check: all views render correctly in dark mode

- [ ] **Step 1: Verify dark mode across key pages**

```bash
cd frontend && npm run dev &
```

Manual checks:
1. Dashboard — carousel bg, cards, text contrast
2. WriteWizard — stepper nodes, form inputs
3. Editor — textarea bg, prose preview
4. HotTopics — rank numbers, source tags
5. ArticleList — grid cards, list rows
6. Sidebar — active indicator contrast

- [ ] **Step 2: Fix any dark mode issues**

Common fixes:
- If card shadows don't render in dark mode, add dark variant shadows
- If input backgrounds are too light, ensure `.dark .input` overrides are working
- If tags lose contrast, verify `.dark .tag-{color}` rules are active

- [ ] **Step 3: Add .dark overrides for card shadows in style.css if missing**

```css
.dark .card {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}
.dark .card-raised {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
```

- [ ] **Step 4: Build verification**

```bash
cd frontend && npm run build
```

Ensure no TypeScript or CSS errors.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/style.css
git commit -m "style: dark mode polish — card shadows, input contrast, tag readability"
```

---

## Implementation Order & Dependencies

```
Task 1 (style.css + fonts) ──→ Everything else depends on this
  ├── Task 2 (Sidebar)
  ├── Task 3 (App + Banner)
  ├── Task 4 (Dashboard)
  ├── Task 5 (WriteWizard)
  ├── Task 6 (Editor)
  ├── Task 7 (HotTopics)
  ├── Task 8 (ArticleList)
  └── Task 9 (Remaining views)
        └── Task 10 (Dark mode QA)
```

Tasks 2-9 can run in parallel after Task 1 completes. Task 10 must run last.
