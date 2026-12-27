# InternClip

Save any internship in one click, instantly check whether you are eligible,
and never miss its deadline or next round.

A Chrome extension (Manifest V3) built with React, TypeScript and Vite.
Local-first: your data stays in your browser, no account needed.

## Build log

- **Day 1** — Project scaffold (Vite + React + TypeScript), Manifest V3,
  placeholder popup that loads in Chrome.
- **Day 2** — Static popup UI with sample internship data, eligibility card,
  skill-match chips and save actions in a minimal monochrome design system.
- **Day 3** — Profile options page with student details and skills, saved
  locally through a `chrome.storage.local` layer with a localStorage fallback.
- **Day 4** — Popup reads the active page with `activeTab` and `scripting`,
  extracts role, company, location, stipend, duration and deadline with a
  generic parser, and shows them in editable fields.

## Develop

```bash
npm install
npm run build
```

Then load the `dist` folder via `chrome://extensions` → Developer mode →
Load unpacked.
