# Translio — DeepL Powered AI Translation Extension

A production-grade browser extension for instant text translation using the DeepL API. Built with React, TypeScript, and Plasmo Framework.

## Features

- Instant floating popup when you highlight text on any page
- DeepL-powered translations with automatic source language detection
- 30+ target languages
- Right-click context menu translation
- Keyboard shortcut: `Ctrl+Shift+T` (Mac: `Cmd+Shift+T`)
- Translation history (up to 100 entries)
- Dark / Light / System theme
- Extension popup with full settings UI
- Shadow DOM isolation — zero style conflicts with host pages

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your DeepL API key

Edit `.env` and replace the placeholder:

```
TRANSLIO=your_deepl_api_key_here
```

Get a free API key at: https://www.deepl.com/pro#developer

> Free tier keys end in `:fx` and get 500,000 characters/month free.

---

## Development

```bash
npm run dev
```

This starts Plasmo in watch mode and outputs to `build/chrome-mv3-dev/`.

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `build/chrome-mv3-dev/` folder

---

## Production Build

```bash
npm run build
```

Output: `build/chrome-mv3-prod/`

### Package for Chrome Web Store

```bash
npm run package
```

Produces a `.zip` file ready for upload to the Chrome Web Store.

---

## Project Structure

```
src/
├── background.ts          # Service worker — API calls, context menus, shortcuts
├── content.tsx            # Content script UI — floating translation popup
├── popup.tsx              # Extension popup — settings & history
├── components/
│   ├── FloatingPopup.tsx  # Main floating popup with animations
│   ├── LanguageSelector.tsx
│   ├── CopyButton.tsx
│   ├── LoadingSpinner.tsx
│   └── ui/
│       ├── Toggle.tsx
│       └── Button.tsx
├── hooks/
│   ├── useTranslation.ts
│   └── useSettings.ts
├── services/
│   ├── deepl.ts           # DeepL API client
│   └── storage.ts         # Chrome storage helpers
├── store/
│   └── index.ts           # Zustand state stores
├── style/
│   ├── content.css        # Tailwind for content script (Shadow DOM)
│   └── popup.css          # Tailwind for extension popup
├── types/
│   └── index.ts
└── utils/
    ├── index.ts
    └── languages.ts
```

---

## Architecture Notes

- **API key security**: The `TRANSLIO` key lives only in `background.ts` (service worker). Content scripts and popups communicate via `chrome.runtime.sendMessage` — the key is never exposed to web page context.
- **Shadow DOM isolation**: The content script UI renders inside a Shadow DOM, ensuring Tailwind styles never collide with the host page's CSS.
- **Retry logic**: The DeepL client retries on 429 (rate limit) with exponential backoff.

---

## Chrome Web Store

Before publishing:
1. Add extension icons: `assets/icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`
2. Test on multiple sites including SPAs
3. Review [Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program-policies/)
4. Run `npm run package` and upload the zip

---

## Tech Stack

- [Plasmo](https://www.plasmo.com/) — Extension framework
- [React 18](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) — Animations
- [Zustand](https://zustand-demo.pmnd.rs/) — State management
- [DeepL API](https://www.deepl.com/docs-api)
