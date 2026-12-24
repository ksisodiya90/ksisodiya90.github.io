# Karan Sisodiya — Interactive Resume App (Astryx Design System)

Interactive multi-view resume & portfolio web app for **Karan Sisodiya**, Software Engineer — Backend & AWS Cloud, rebuilt on Meta's open-source [**Astryx Design System**](https://astryx.atmeta.com/).

## Highlights
- **React 19 + TypeScript + Vite** powered by `@astryxdesign/core` and official `@astryxdesign/theme-*` packages
- **3 hash-routed views** (`Overview`, `Experience`, `Contact`) inside Astryx `AppShell`, `TopNav`, and responsive `MobileNav`
- **7 official Astryx themes** (`Neutral`, `Stone`, `Butter`, `Matcha`, `Chocolate`, `Gothic`, `Y2K`) with live Light / Dark / System mode switching
- **Interactive Architecture Walkthroughs**: animated step-by-step theme-aware SVG diagrams for 4 production systems inside Astryx `Dialog`
- **Skill-to-Experience Cross-Filtering**: interactive Astryx `Token` tags highlight matching career bullets in `Experience`
- **Native Astryx `CommandPalette` (`⌘K` / `Ctrl+K`)** and **Interactive Developer CLI (`` ` ``)** with live `go test ./...`, `curl contact`, and `theme <slug>` commands

## Development
```bash
npm install
npm run dev
```

## Production Build & Astryx Diagnostics
```bash
npm run build
npm run astryx -- doctor --built dist
```
