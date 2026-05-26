# Translio — Complete Project Documentation

---

## Table of Contents

1. [What Is This Project](#1-what-is-this-project)
2. [Tech Stack](#2-tech-stack)
3. [How It Works — Overview](#3-how-it-works--overview)
4. [Full Folder Structure](#4-full-folder-structure)
5. [Every File — Detailed Breakdown](#5-every-file--detailed-breakdown)
6. [Environment Variables](#6-environment-variables)
7. [How to Set Up](#7-how-to-set-up)
8. [How to Build & Load in Chrome](#8-how-to-build--load-in-chrome)
9. [How to Publish to Chrome Web Store](#9-how-to-publish-to-chrome-web-store)
10. [Data Flow — How a Translation Happens](#10-data-flow--how-a-translation-happens)
11. [Chrome Messaging Architecture](#11-chrome-messaging-architecture)
12. [State Management](#12-state-management)
13. [Security Architecture](#13-security-architecture)
14. [Keyboard Shortcuts & Context Menu](#14-keyboard-shortcuts--context-menu)
15. [Storage Strategy](#15-storage-strategy)
16. [DeepL API Details](#16-deepl-api-details)
17. [Supported Languages](#17-supported-languages)

---

## 1. What Is This Project

**Translio** is a Chromium browser extension (Chrome, Edge, Brave) that lets users instantly translate any selected/highlighted text on any webpage using the **DeepL Translation API**.

When you highlight text on any webpage, a clean floating popup appears near your cursor showing the translation. You can also translate via right-click context menu or keyboard shortcut.

The extension has a settings popup accessible from the extension icon where you can manage your target language, theme, translation history, and preferences.

---

## 2. Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **Plasmo** | 0.88.0 | Extension framework — handles manifest generation, build, Shadow DOM injection |
| **React** | 18.2.0 | UI rendering for popup, content script UI, extension popup page |
| **TypeScript** | 5.3.3 | Type safety across all files |
| **Tailwind CSS** | 3.4.x | Utility-first styling |
| **Framer Motion** | 11.x | Smooth open/close animations on the floating popup |
| **Zustand** | 4.5.x | Lightweight global state management |
| **DeepL API** | v2 | The actual translation engine |
| **Chrome Extension MV3** | — | Manifest V3 — latest Chrome extension standard |

---

## 3. How It Works — Overview

There are **three distinct execution contexts** in a Chrome extension:

```
┌─────────────────────────────────────────────────────┐
│  WEBPAGE (any site the user visits)                 │
│  ┌───────────────────────────────────────────────┐  │
│  │  Content Script (content.tsx)                 │  │
│  │  - Runs inside the page                       │  │
│  │  - Detects text selection                     │  │
│  │  - Renders floating popup in Shadow DOM       │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         │ chrome.runtime.sendMessage()
         ▼
┌─────────────────────────────────────────────────────┐
│  BACKGROUND SERVICE WORKER (background.ts)          │
│  - Isolated, persistent background process          │
│  - Holds the DeepL API key                         │
│  - Makes all API calls to DeepL                    │
│  - Manages context menus and keyboard shortcuts     │
└─────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│  EXTENSION POPUP (popup.tsx)                        │
│  - Opens when user clicks the extension icon        │
│  - Settings, history, theme toggle                  │
└─────────────────────────────────────────────────────┘
```

**Why this separation matters:**  
The API key lives only in the background service worker. Content scripts (which run in the context of web pages) never have direct access to the key. All translation requests are proxied through the background.

---

## 4. Full Folder Structure

```
D:/Translio/
│
├── .env                          ← Your DeepL API key (never commit this)
├── .env.example                  ← Template showing what env vars are needed
├── package.json                  ← Dependencies, scripts, Plasmo manifest config
├── tsconfig.json                 ← TypeScript configuration (extends Plasmo base)
├── tailwind.config.js            ← Tailwind theme — colors, fonts, shadows, animations
├── postcss.config.js             ← PostCSS plugins (Tailwind + Autoprefixer)
├── README.md                     ← Quick-start guide
├── DOCS.md                       ← This file — full documentation
│
└── src/
    │
    ├── background.ts             ← [BACKGROUND] Service worker entry point
    ├── content.tsx               ← [CONTENT SCRIPT] Floating popup injected into pages
    ├── popup.tsx                 ← [EXTENSION POPUP] The settings/history popup
    │
    ├── components/               ← Reusable React UI components
    │   ├── FloatingPopup.tsx     ← The main floating translation card
    │   ├── LanguageSelector.tsx  ← Searchable language dropdown
    │   ├── CopyButton.tsx        ← Copy-to-clipboard button with feedback
    │   ├── LoadingSpinner.tsx    ← Animated SVG spinner
    │   └── ui/
    │       ├── Toggle.tsx        ← On/off switch component
    │       └── Button.tsx        ← Reusable styled button (3 variants)
    │
    ├── hooks/                    ← Custom React hooks
    │   ├── useTranslation.ts     ← Sends translate message to background, updates store
    │   └── useSettings.ts        ← Loads/saves settings via background messaging
    │
    ├── services/                 ← Business logic, external integrations
    │   ├── deepl.ts              ← DeepL API client with retry logic
    │   └── storage.ts            ← Chrome storage read/write helpers
    │
    ├── store/
    │   └── index.ts              ← Zustand stores (floating popup state + extension state)
    │
    ├── style/
    │   ├── content.css           ← Tailwind CSS injected into Shadow DOM (content script)
    │   └── popup.css             ← Tailwind CSS for the extension popup page
    │
    ├── types/
    │   └── index.ts              ← All TypeScript interfaces and types
    │
    └── utils/
        ├── index.ts              ← Helper utilities (truncate, debounce, positioning, etc.)
        └── languages.ts          ← DeepL language list with codes and names
```

---

## 5. Every File — Detailed Breakdown

---

### `package.json`

The project manifest for npm. Three important sections:

**`scripts`**
```
npm run dev      → Start Plasmo in watch mode (hot reload)
npm run build    → Production build
npm run package  → Creates a .zip ready for Chrome Web Store upload
```

**`dependencies`** — what ships in the extension bundle:
- `plasmo` — the build framework
- `react` + `react-dom` — UI rendering
- `framer-motion` — animations
- `zustand` — state management

**`devDependencies`** — only used during build/dev:
- `@types/chrome` — TypeScript types for Chrome extension APIs
- `tailwindcss` + `postcss` + `autoprefixer` — CSS processing
- `typescript` — type checking

**`manifest`** section — this is Plasmo-specific. Plasmo reads this and merges it into the final `manifest.json`:
- `host_permissions` — allows fetch requests to DeepL's API domains
- `permissions` — `storage` (save settings/history), `contextMenus` (right-click menu), `activeTab` (access current tab)
- `commands` — defines `Ctrl+Shift+T` and `Ctrl+Shift+Y` keyboard shortcuts

---

### `tsconfig.json`

TypeScript configuration. Key setting:
```json
"paths": { "~*": ["./src/*"] }
```
This enables the `~` import alias. So `import X from "~components/X"` resolves to `src/components/X`. Plasmo requires this convention.

---

### `tailwind.config.js`

Tailwind configuration. Key customizations:

- `darkMode: "class"` — dark mode activates when a parent element has class `dark`
- **Brand color palette** — blue shades (`brand-50` through `brand-900`) used throughout the UI
- **Custom shadows** — `shadow-popup` and `shadow-popup-dark` for the floating card
- **Custom animations** — `fade-in` and `slide-up` keyframes (supplementing Framer Motion)
- **Font** — Inter as the primary font

---

### `postcss.config.js`

Minimal PostCSS config that enables Tailwind and Autoprefixer. Required for Tailwind to process the CSS files.

---

### `.env`

```
TRANSLIO=your_deepl_api_key_here
```

This is the only environment variable needed. Plasmo reads this at build time and replaces `process.env.TRANSLIO` in the background bundle.

**Never commit this file.** Add `.env` to `.gitignore`.

---

### `.env.example`

Same as `.env` but with a placeholder value. Safe to commit. Shows teammates what environment variables are required.

---

### `src/types/index.ts`

All TypeScript types and interfaces used across the project. Central location — avoids circular imports.

**Key types:**

| Type | Description |
|---|---|
| `ExtensionSettings` | User preferences: enabled, targetLanguage, theme, showOriginalText, popupDelay |
| `TranslationHistoryItem` | A single history entry with id, text, langs, timestamp, url, pageTitle |
| `TranslationResult` | DeepL API response: translatedText + detectedSourceLang |
| `TranslationStatus` | `"idle" \| "loading" \| "success" \| "error"` — drives UI states |
| `PopupPosition` | `{ x: number, y: number }` — pixel coordinates of floating popup |
| `LanguageOption` | `{ code, name, nativeName }` — a single language entry |
| `MessageAction` | Union type of all possible Chrome message action strings |
| `ChromeMessage<T>` | Generic wrapper for all chrome.runtime.sendMessage calls |
| `TranslatePayload` | What content script sends: `{ text, targetLang, sourceLang? }` |
| `TranslateResponse` | What background replies with: `{ success, data?, error? }` |
| `AddToHistoryPayload` | Payload for storing a history item |

---

### `src/utils/languages.ts`

The full list of languages DeepL supports as **target languages** as of 2024.

**Exports:**

| Export | Type | Description |
|---|---|---|
| `DEEPL_LANGUAGES` | `LanguageOption[]` | Array of all 32 supported languages |
| `DEFAULT_LANGUAGE` | `string` | `"EN-US"` — the default target |
| `getLanguageByCode(code)` | Function | Returns a `LanguageOption` by code or `undefined` |
| `getLanguageName(code)` | Function | Returns the English name for a language code |

Each entry has:
- `code` — DeepL API code (e.g. `"EN-US"`, `"ZH"`, `"PT-BR"`)
- `name` — English display name (e.g. `"English (US)"`)
- `nativeName` — Name in its own language (e.g. `"中文（简体）"`)

---

### `src/utils/index.ts`

General helper utilities used across content script, popup, and components.

| Function | Description |
|---|---|
| `truncateText(text, maxLength)` | Truncates text to max length with `…`. Default 120 chars. |
| `generateId()` | Creates a unique string ID using timestamp + random. Used for history items. |
| `formatTimestamp(ts)` | Formats a Unix timestamp into `"May 26, 2:30 PM"` format. |
| `clamp(value, min, max)` | Constrains a number to a range. |
| `debounce(fn, delay)` | Returns a debounced version of a function. Used on mouseup handler to avoid triggering translation while user is still dragging. |
| `isValidText(text)` | Returns true if text is non-empty and under 5000 chars. Guards against translating empty selections or huge blobs. |
| `sleep(ms)` | Returns a Promise that resolves after `ms` milliseconds. Used in retry logic. |
| `calculatePopupPosition(mouseX, mouseY, popupWidth, popupHeight)` | Given a mouse position, calculates where to place the popup so it doesn't overflow the viewport. Adds padding from edges. If popup would go below the fold, moves it above the cursor instead. |

---

### `src/services/deepl.ts`

The DeepL API client. This file is **imported only by `background.ts`** — it never runs in content scripts or the popup.

**`translateWithDeepL(payload, apiKey, retries = 2)`**

The main export. Parameters:
- `payload.text` — text to translate (max 5000 chars)
- `payload.targetLang` — DeepL target language code
- `payload.sourceLang` — optional, omit for auto-detection
- `apiKey` — passed in from background.ts at call time
- `retries` — how many times to retry on failure (default: 2)

**API URL selection:**  
DeepL has two endpoints:
- Free tier keys end with `:fx` → uses `https://api-free.deepl.com/v2/translate`
- Pro keys → uses `https://api.deepl.com/v2/translate`

The function auto-detects which to use based on the key format.

**Error handling:**

| HTTP Status | Error thrown |
|---|---|
| 429 | "Rate limit exceeded." — retries with 1s then 2s backoff |
| 403 | "Invalid API key." — no retry |
| 456 | "Monthly quota exceeded." — no retry |
| Other non-2xx | `"Translation failed (status)"` |
| Network error | "Network error. Check your internet connection." |

**Retry strategy:**
- Up to `retries` additional attempts (default 2, so up to 3 total calls)
- On 429: waits `1000ms × (attempt + 1)` before retrying
- On other errors: waits `500ms × (attempt + 1)` before retrying

---

### `src/services/storage.ts`

Chrome storage wrapper. Abstracts `chrome.storage.sync` and `chrome.storage.local` behind clean async functions.

**Why two storage types?**
- `chrome.storage.sync` — synced across the user's devices (5MB limit, 8KB per item). Used for **settings**.
- `chrome.storage.local` — device-only (10MB limit). Used for **translation history**.

**Storage keys:**
- `lf_settings` — stores the `ExtensionSettings` object
- `lf_history` — stores an array of `TranslationHistoryItem`

**Exports:**

| Function | Storage | Description |
|---|---|---|
| `DEFAULT_SETTINGS` | — | The default `ExtensionSettings` object |
| `getSettings()` | sync | Reads settings, merges with defaults (handles missing keys) |
| `saveSettings(patch)` | sync | Merges patch into current settings and saves |
| `getHistory()` | local | Returns the history array, empty array if none |
| `addToHistory(item)` | local | Prepends new item to history. Trims to max 100 items. Auto-generates `id` and `timestamp`. |
| `clearHistory()` | local | Empties the history array |

---

### `src/store/index.ts`

Two Zustand stores for global React state. Zustand is used because it works cleanly with React outside of a traditional React tree (useful in content scripts).

**`usePopupStore`**

Controls the floating translation popup state. Used in `content.tsx` and `FloatingPopup.tsx`.

| Field | Type | Description |
|---|---|---|
| `floating.isVisible` | boolean | Whether the popup is shown |
| `floating.selectedText` | string | The text the user highlighted |
| `floating.position` | `{ x, y }` | Pixel coordinates of the popup |
| `floating.status` | TranslationStatus | `idle / loading / success / error` |
| `floating.result` | TranslationResult or null | The DeepL response |
| `floating.error` | string or null | Error message to display |
| `floating.targetLanguage` | string | Currently selected target language |
| `setFloating(patch)` | action | Partial update to floating state |
| `resetFloating()` | action | Resets everything back to defaults |

**`useExtensionStore`**

Used in the extension popup page (`popup.tsx`) for settings and history.

| Field | Type | Description |
|---|---|---|
| `settings` | ExtensionSettings | Current user settings |
| `history` | TranslationHistoryItem[] | Translation history list |
| `setSettings(patch)` | action | Partial settings update |
| `setHistory(items)` | action | Replaces the history list |

---

### `src/hooks/useTranslation.ts`

Custom hook that sends a translate message to the background and updates the Zustand store with the result.

**`useTranslation()`** returns `{ translate }`.

**`translate(text, targetLang, sourceLang?)`:**
1. Immediately sets store status to `"loading"` and clears previous result/error
2. Calls `chrome.runtime.sendMessage` with action `"TRANSLATE"` and the payload
3. On response:
   - Success → sets status `"success"` and stores the `TranslationResult`
   - Error → sets status `"error"` and stores the error message
   - Chrome runtime error → shows a generic "Extension error" message

---

### `src/hooks/useSettings.ts`

Custom hook for loading and saving extension settings.

**`useSettings()`** returns `{ settings, updateSettings }`.

On mount, sends `GET_SETTINGS` message to background and hydrates the Zustand store.

**`updateSettings(patch)`:**
1. Optimistically updates the local Zustand store immediately
2. Sends `UPDATE_SETTINGS` message to background to persist

---

### `src/background.ts`

The **background service worker**. This is the most important file in the extension. It is the only context that has access to the DeepL API key.

**`const API_KEY = process.env.TRANSLIO ?? ""`**  
Plasmo replaces this at build time with the value from `.env`. The key is compiled directly into this bundle and is only accessible here.

**Context menu setup (`createContextMenus`):**  
Called on `onInstalled` and `onStartup`. Creates 8 context menu items:
- "Translate with Translio" (uses user's default language)
- "Translate to English"
- "Translate to German"
- "Translate to French"
- "Translate to Spanish"
- "Translate to Chinese"
- "Translate to Arabic"
- "Translate to Russian"

**Context menu click handler:**  
Reads user's settings to get default language, maps the clicked menu item ID to a language code, then sends a `SHOW_POPUP` message to the active tab's content script with the selected text and target language.

**Keyboard shortcut handler:**  
Listens for `chrome.commands.onCommand`. When `translate-selection` or `reopen-popup` fires, sends `SHORTCUT_TRANSLATE` to the current tab's content script.

**Message listener (`chrome.runtime.onMessage`):**  
Handles all messages from content scripts and the popup:

| Action | What it does | Returns |
|---|---|---|
| `TRANSLATE` | Calls `translateWithDeepL()` with the payload and API key | `{ success, data }` or `{ success: false, error }` |
| `GET_SETTINGS` | Calls `getSettings()` from storage service | `{ success, data: ExtensionSettings }` |
| `UPDATE_SETTINGS` | Calls `saveSettings(payload)` | `{ success }` |
| `GET_HISTORY` | Calls `getHistory()` | `{ success, data: TranslationHistoryItem[] }` |
| `ADD_TO_HISTORY` | Calls `addToHistory(payload.item)` | `{ success }` |
| `CLEAR_HISTORY` | Calls `clearHistory()` | `{ success }` |

All handlers return `true` to keep the message channel open for async responses.

---

### `src/content.tsx`

The **content script** injected into every webpage. It uses Plasmo's CSUI (Content Script UI) system.

**Plasmo CSUI exports:**

| Export | Description |
|---|---|
| `config` | Tells Plasmo to inject this into all URLs, top frame only |
| `getShadowHostId` | Names the Shadow DOM host element `"translio-shadow-host"` |
| `getStyle` | Injects the compiled Tailwind CSS into the Shadow DOM |
| `default ContentApp` | The React component Plasmo renders inside the Shadow DOM |

**Shadow host positioning:**  
On mount, the component finds the `#translio-shadow-host` element and sets:
- `position: fixed` at top-left of viewport
- `width: 100vw, height: 100vh` — full screen
- `pointer-events: none` — so clicks pass through to the page
- `z-index: 2147483647` — maximum possible z-index

The floating popup inside has `pointer-events: auto` so it is clickable.

**Settings loading on mount:**  
Requests settings from background to sync the target language with user preferences.

**Text selection detection:**  
Listens for `mouseup` events on the document. Uses `debounce(200ms)` so the handler doesn't fire prematurely while the user is still dragging to select.

On mouseup:
1. Gets `window.getSelection().toString()`
2. Validates with `isValidText()` (non-empty, under 5000 chars)
3. Ignores if click was inside the popup itself
4. Calls `calculatePopupPosition()` to position safely within viewport
5. Updates the Zustand store: `setFloating({ isVisible: true, selectedText, position, ... })`

**Message listener:**  
Handles incoming messages from the background:
- `SHOW_POPUP` — triggered by context menu clicks. Shows popup centered on screen with the provided text and target language.
- `SHORTCUT_TRANSLATE` — triggered by keyboard shortcut. Gets current text selection, uses its bounding rect for positioning.

---

### `src/components/FloatingPopup.tsx`

The main floating translation card. Rendered inside the Shadow DOM via `content.tsx`.

**Props:** `{ isDark: boolean }` — passes dark mode state down for the `dark` class.

**Structure:**

```
┌──────────────────────────────────────┐
│ Header                               │
│  [Translio logo]  [LangSelector] ✕ │
├──────────────────────────────────────┤
│ Source text section                  │
│  SOURCE LANG BADGE                   │
│  "Selected text preview here…"       │
├──────────────────────────────────────┤
│ Translation area                     │
│  [Loading spinner…]                  │
│  [Error message with icon]           │
│  TARGET LANG BADGE                   │
│  "Translated text result here"       │
├──────────────────────────────────────┤
│ Footer (only on success)             │
│  Powered by DeepL       [Copy] btn   │
└──────────────────────────────────────┘
```

**Framer Motion animation:**
- Uses `AnimatePresence` to animate unmount
- Enter: fades in, moves up 6px, scales from 0.97 → 1
- Exit: fades out, moves down slightly
- Duration: 150ms ease-out

**Close behavior:**
- Click outside the popup → `resetFloating()`
- Press `Escape` → `resetFloating()`
- 200ms delay on the outside-click listener so the same mouseup that opened it doesn't immediately close it

**Auto-retranslate:**  
`useEffect` watches `isVisible`, `selectedText`, and `targetLanguage`. Any change triggers a new translation. This means changing the language in the dropdown immediately re-translates.

---

### `src/components/LanguageSelector.tsx`

Searchable dropdown for selecting a target language.

**Props:** `{ value: string, onChange: (code) => void, className?: string }`

**Features:**
- Shows selected language name as the trigger button
- Dropdown opens upward (`bottom-full`) so it doesn't go off-screen when popup is near the bottom of the viewport
- Search input auto-focuses when dropdown opens
- Filters by English name, native name, or language code
- Highlights the currently selected language in blue
- Closes on outside click via `mousedown` listener

---

### `src/components/CopyButton.tsx`

Copy-to-clipboard button with visual feedback.

**Props:** `{ text: string, className?: string }`

Uses `navigator.clipboard.writeText()` as the primary method. Falls back to the legacy `document.execCommand('copy')` approach for compatibility.

After copying:
- Switches to a green "Copied" state with a checkmark icon
- Reverts to the original "Copy" state after 2 seconds

---

### `src/components/LoadingSpinner.tsx`

A simple SVG spinner.

**Props:** `{ size?: number, className?: string }` (default size: 18px)

Uses an SVG circle with `strokeDasharray` and Tailwind's `animate-spin` class. The partial circle creates the classic circular loading indicator.

---

### `src/components/ui/Toggle.tsx`

An accessible on/off toggle switch.

**Props:** `{ checked, onChange, label?, disabled? }`

- Uses `role="switch"` and `aria-checked` for accessibility
- Smooth 200ms translate animation on the thumb
- Blue when on (`bg-brand-600`), gray when off
- Optional text label rendered to the right

---

### `src/components/ui/Button.tsx`

Reusable button component with 3 variants and 2 sizes.

**Variants:**
- `primary` — blue background, white text (default)
- `ghost` — transparent, gray text, hover background
- `danger` — red tint, used for "Clear History"

**Sizes:**
- `sm` — smaller padding, `text-xs`
- `md` — normal padding, `text-sm` (default)

---

### `src/popup.tsx`

The extension popup that opens when the user clicks the extension icon in the Chrome toolbar.

**Two tabs:**

**Settings tab:**
- Enable/disable toggle in the header
- Default language selector
- Theme selector (Light / Dark / System — buttons group)
- Preferences toggle (Show original text)
- Keyboard shortcut reference
- "Saved" flash indicator on any change

**History tab:**
- Sorted newest-first list of translations
- Each item shows: source lang → target lang, timestamp, original text truncated, translated text truncated
- "Clear History" button at the bottom
- Empty state illustration when no history

**Dark mode:**  
Reads `settings.theme`. If `"system"`, checks `window.matchMedia("(prefers-color-scheme: dark)")`.

---

### `src/style/content.css`

Tailwind CSS stylesheet compiled and injected into the Shadow DOM by Plasmo's `data-text:` import.

Includes:
- `@tailwind base`, `components`, `utilities` directives
- Google Fonts Inter import
- `.line-clamp-2` utility (for the source text preview)
- Custom scrollbar styles for the language dropdown

**Why a separate CSS file?**  
The Shadow DOM is isolated from the page's styles. This file's compiled output is injected as a `<style>` tag inside the shadow root so the popup has its full Tailwind stylesheet available without affecting the host page.

---

### `src/style/popup.css`

Tailwind CSS for the extension popup page (`popup.tsx`). Same directives as `content.css` but loaded via normal `import` at the top of `popup.tsx`.

Also includes base `* { box-sizing: border-box }` reset, body font settings, and custom scrollbar styling.

---

## 6. Environment Variables

| Variable | Where used | Description |
|---|---|---|
| `TRANSLIO` | `src/background.ts` only | Your DeepL API key |

**How it works:**  
Plasmo uses the `.env` file during build. It replaces `process.env.TRANSLIO` in the compiled background bundle with the actual string value. This happens at **build time** — the value is statically embedded in `background.js` in the build output.

Variables **without** the `PLASMO_PUBLIC_` prefix are only compiled into background bundles. Content scripts and popup cannot access them at runtime — only the background worker can.

---

## 7. How to Set Up

### Prerequisites

- Node.js 18+ installed
- npm or pnpm
- A DeepL API account (free at [deepl.com](https://www.deepl.com/pro#developer))

### Step 1 — Clone / Open project

```bash
cd D:/Translio
```

### Step 2 — Install dependencies

```bash
npm install
```

This installs Plasmo, React, Tailwind, Framer Motion, Zustand, and all dev dependencies.

### Step 3 — Add your API key

Open `.env` and replace the placeholder:

```
TRANSLIO=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx:fx
```

Free API keys from DeepL end in `:fx`. Pro keys do not. The code detects this automatically to call the correct endpoint.

### Step 4 — Start development mode

```bash
npm run dev
```

Plasmo watches for file changes and rebuilds automatically. Output goes to `build/chrome-mv3-dev/`.

---

## 8. How to Build & Load in Chrome

### Load in Chrome (Development)

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** toggle (top right corner)
3. Click **Load unpacked**
4. Navigate to `D:/Translio/build/chrome-mv3-dev/` and click Select Folder
5. The extension appears in your toolbar

After any code change, Plasmo rebuilds automatically. Refresh the extensions page or reload the tab to see changes.

### Production Build

```bash
npm run build
```

Output: `build/chrome-mv3-prod/`

### Package for Store

```bash
npm run package
```

This creates a `.zip` file in the `build/` directory ready for Chrome Web Store upload.

---

## 9. How to Publish to Chrome Web Store

1. Add icons to `assets/`:
   - `icon16.png` (16×16)
   - `icon32.png` (32×32)
   - `icon48.png` (48×48)
   - `icon128.png` (128×128)

2. Run `npm run package`

3. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)

4. Click **New Item**, upload the `.zip`

5. Fill in the store listing:
   - Description
   - Screenshots (1280×800 or 640×400)
   - Privacy policy (required — mention you use DeepL API)

6. Submit for review (typically 1–3 business days)

**Important:** Do not include your `.env` file in the submission. The API key is compiled into the bundle at build time.

---

## 10. Data Flow — How a Translation Happens

```
1. User highlights text on a webpage
         │
         ▼
2. content.tsx — mouseup event fires (debounced 200ms)
   → window.getSelection().toString()
   → isValidText() check
   → calculatePopupPosition()
   → usePopupStore.setFloating({ isVisible: true, selectedText, position })
         │
         ▼
3. FloatingPopup.tsx renders (Framer Motion fade-in)
   → useEffect detects isVisible + selectedText change
   → calls useTranslation().translate(text, targetLang)
         │
         ▼
4. useTranslation.ts
   → setFloating({ status: "loading" })
   → chrome.runtime.sendMessage({ action: "TRANSLATE", payload: { text, targetLang } })
         │
         ▼
5. background.ts receives message
   → calls translateWithDeepL(payload, API_KEY)
         │
         ▼
6. deepl.ts sends POST to DeepL API
   → https://api-free.deepl.com/v2/translate
   → Waits for response
         │
         ▼
7. DeepL responds with translated text + detected source language
         │
         ▼
8. background.ts calls sendResponse({ success: true, data: { translatedText, detectedSourceLang } })
         │
         ▼
9. useTranslation.ts callback fires
   → setFloating({ status: "success", result: data })
         │
         ▼
10. FloatingPopup.tsx re-renders
    → Shows source lang badge + original text
    → Shows target lang badge + translated text
    → Shows Copy button and DeepL credit
```

---

## 11. Chrome Messaging Architecture

All cross-context communication uses `chrome.runtime.sendMessage` with a typed `ChromeMessage` object:

```typescript
{ action: MessageAction, payload?: T }
```

| Sender | Action | Receiver | Payload | Response |
|---|---|---|---|---|
| content / popup | `TRANSLATE` | background | `{ text, targetLang, sourceLang? }` | `{ success, data: TranslationResult }` |
| content / popup | `GET_SETTINGS` | background | — | `{ success, data: ExtensionSettings }` |
| content / popup | `UPDATE_SETTINGS` | background | `Partial<ExtensionSettings>` | `{ success }` |
| popup | `GET_HISTORY` | background | — | `{ success, data: TranslationHistoryItem[] }` |
| content | `ADD_TO_HISTORY` | background | `{ item }` | `{ success }` |
| popup | `CLEAR_HISTORY` | background | — | `{ success }` |
| background | `SHOW_POPUP` | content | `{ text, targetLang }` | — |
| background | `SHORTCUT_TRANSLATE` | content | — | — |

---

## 12. State Management

### Why Zustand?

Zustand works outside of React's context provider system. This matters for content scripts — the React tree inside the Shadow DOM is isolated, and Zustand's store subscribes work without wrapping the whole app in a `<Provider>`.

### Store structure

**`usePopupStore`** — lives in content script  
Drives the floating popup's visibility, position, text, and translation status.

**`useExtensionStore`** — lives in extension popup  
Holds settings and history displayed in the popup page.

The two stores are independent. The extension popup loads its state fresh from Chrome storage via background messaging on every open.

---

## 13. Security Architecture

| Concern | How it's handled |
|---|---|
| API key exposure | `TRANSLIO` only compiled into `background.ts` bundle. Content scripts never see it. |
| Shadow DOM isolation | Content script UI is in its own Shadow DOM — no CSS or JS leaks into the host page |
| No innerHTML injection | All content is rendered via React (textContent). No `dangerouslySetInnerHTML` used anywhere. |
| Message validation | Background checks `action` type before handling messages |
| Minimal permissions | Only `storage`, `contextMenus`, `activeTab` — no `tabs`, `history`, `cookies`, etc. |
| No external scripts | No CDN scripts. All code is bundled at build time. |

---

## 14. Keyboard Shortcuts & Context Menu

### Keyboard Shortcuts

Defined in `package.json` under `manifest.commands`:

| Shortcut | Windows/Linux | Mac | Action |
|---|---|---|---|
| Translate selection | `Ctrl+Shift+T` | `Cmd+Shift+T` | Shows popup for current selection |
| Reopen popup | `Ctrl+Shift+Y` | `Cmd+Shift+Y` | Reopens translation popup |

To change shortcuts: `chrome://extensions/shortcuts`

### Context Menu

Right-click on selected text to see the Translio submenu with language-specific options. Handled entirely in `background.ts` via `chrome.contextMenus`.

---

## 15. Storage Strategy

| Data | Storage type | Key | Max size |
|---|---|---|---|
| Settings | `chrome.storage.sync` | `lf_settings` | Synced across devices |
| History | `chrome.storage.local` | `lf_history` | 100 items max, device only |

The history is capped at **100 items** in `addToHistory()` — oldest entries are dropped automatically with `.slice(0, 100)`.

---

## 16. DeepL API Details

**Endpoint selection:**
- Free API key (ends with `:fx`): `https://api-free.deepl.com/v2/translate`
- Pro API key: `https://api.deepl.com/v2/translate`

**Request format:**
```
POST /v2/translate
Content-Type: application/x-www-form-urlencoded
Authorization: DeepL-Auth-Key YOUR_KEY

text=Hello+world&target_lang=DE
```

**Response format:**
```json
{
  "translations": [
    {
      "detected_source_language": "EN",
      "text": "Hallo Welt"
    }
  ]
}
```

**Free tier limits:**
- 500,000 characters per month
- No rate limit specified (but 429 handling is built in)

**Character counting:**  
DeepL counts characters in the source text. Whitespace counts. The extension validates that text is under 5000 characters before sending.

---

## 17. Supported Languages

All 32 DeepL target languages supported by Translio:

| Code | English Name | Native Name |
|---|---|---|
| AR | Arabic | العربية |
| BG | Bulgarian | Български |
| CS | Czech | Čeština |
| DA | Danish | Dansk |
| DE | German | Deutsch |
| EL | Greek | Ελληνικά |
| EN-GB | English (UK) | English (UK) |
| EN-US | English (US) | English (US) |
| ES | Spanish | Español |
| ET | Estonian | Eesti |
| FI | Finnish | Suomi |
| FR | French | Français |
| HU | Hungarian | Magyar |
| ID | Indonesian | Bahasa Indonesia |
| IT | Italian | Italiano |
| JA | Japanese | 日本語 |
| KO | Korean | 한국어 |
| LT | Lithuanian | Lietuvių |
| LV | Latvian | Latviešu |
| NB | Norwegian | Norsk |
| NL | Dutch | Nederlands |
| PL | Polish | Polski |
| PT-BR | Portuguese (BR) | Português (BR) |
| PT-PT | Portuguese (EU) | Português (EU) |
| RO | Romanian | Română |
| RU | Russian | Русский |
| SK | Slovak | Slovenčina |
| SL | Slovenian | Slovenščina |
| SV | Swedish | Svenska |
| TR | Turkish | Türkçe |
| UK | Ukrainian | Українська |
| ZH | Chinese (Simplified) | 中文（简体） |

> **Note on Urdu:** DeepL does not currently support Urdu as a target language. It is not included to avoid API errors.

---

*Translio v1.0.0 — Built with Plasmo, React, TypeScript, Tailwind CSS, and DeepL API*
