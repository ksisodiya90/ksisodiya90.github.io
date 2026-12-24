# Karan Sisodiya — Interactive Resume App (Astryx Design System)

Interactive multi-view resume & portfolio web app for **Karan Sisodiya**, Backend & AWS Cloud Software Engineer, rebuilt on Meta's open-source [**Astryx Design System**](https://astryx.atmeta.com/).

## Highlights
- **React 19 + TypeScript + Vite** powered by `@astryxdesign/core` with lazy-loaded views and dialogs
- **3 hash-routed views** (`Overview`, `Experience`, `Contact`) inside Astryx `AppShell`, `TopNav`, and responsive `MobileNav`
- **2 restrained Astryx themes** (`Neutral` and `Stone`) with live Light / Dark / System mode switching and zero-FOUC pre-hydration detection
- **Interactive Architecture Walkthroughs**: accessible, horizontally scrollable step-by-step SVG diagrams for 4 selected systems inside Astryx `Dialog`
- **Skill-to-Experience Cross-Filtering**: interactive Astryx `Button` filter chips highlight matching career bullets in `Experience`
- **Command Palette (`⌘K` / `Ctrl+K`)**, **Interactive Developer CLI**, and a complete `@media print` resume view

## Development
```bash
npm install
npm run dev
```

## Production Build & Astryx Diagnostics
```bash
npm run build
npm run astryx -- doctor --built .
```
