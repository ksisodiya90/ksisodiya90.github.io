# Lawnchair Lite (Custom Build)

Lightweight custom build of Lawnchair (`16-dev`) with heavy subsystems stripped out and ColorOS 17 gesture navigation fixes included.

## Download

- **Direct Raw APK Download:** [Download `Lawnchair-Lite-16-Dev.apk` (15.8 MB)](https://raw.githubusercontent.com/ksisodiya90/ksisodiya90.github.io/main/lawnchair-lite/Lawnchair-Lite-16-Dev.apk)
- **GitHub Pages Mirror:** [Download via `ksisodiya90.github.io`](https://ksisodiya90.github.io/lawnchair-lite/Lawnchair-Lite-16-Dev.apk)

## Build Details

| Property | Value |
| --- | --- |
| **File** | `Lawnchair-Lite-16-Dev.apk` |
| **Package ID** | `app.lawnchair` |
| **Version** | `16.Dev.(438e1d6)` (`versionCode: 1600020100`) |
| **Build Type** | Release (R8 minified & resource shrunk, test-signed) |
| **Size** | 15.80 MB (`16,569,168` bytes) |
| **Android SDK** | Min Android 8.0 (API 26) / Target Android 17 (API 37) |
| **ABIs** | `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` |
| **SHA-256** | `28e65ccb6f1441e2c19c4484e05ea82574ca16f2bfb1b32debfe442f8def9952` |
| **Signing Cert SHA-256** | `a6e1e3fdd88b6b490775e42de99c148642f42747fe1535670996e383bb1642fa` |

## What's Changed

### Removed for a Lighter Package
- **Universal Search** — Removed web, contacts, files, settings, and `fuzzywuzzy` search providers; replaced with a lightweight local app-name filter (`SimpleAppSearchAlgorithm`).
- **On-Device App Predictions** — Removed prediction providers, settings screens, and drawer/hotseat suggestion rows.
- **Monet Color Engine** — Removed `kdrag0n/colorkt` and dynamic Monet palette generation; replaced with a static tonal color scheme.
- **Gesture & Taskbar Tutorials** — Removed onboarding gesture tutorials, Taskbar education tooltips, raw animation assets, and `airbnb-lottie`.

### Added for Oppo / ColorOS 17
- **ColorOS ROM Detection Fix** — Updated ColorOS detection to check `ro.build.version.oplusrom` and `ro.oplus.version`.
- **Shizuku Gesture-Delay Fix** — Integrated an optional Shizuku-powered gesture gate to fix choppy swipe-up home/recents transitions and tap delays on ColorOS 17.

## ColorOS 17 Gesture Fix Setup

1. Install **Shizuku** on your Oppo phone and start it using **Wireless Debugging** (*Settings → Additional Settings → Developer Options → Wireless Debugging*).
2. Set **Lawnchair** as your default Home app (*Settings → Apps → Default apps → Home app*).
3. Open **Lawnchair Settings → Experimental Features → ColorOS gesture delay fix**, turn it on, and tap **Allow** on the Shizuku permission prompt.
4. *(Recommended)* In Oppo App Info for both Lawnchair and Shizuku, enable **Allow background activity** so the service stays active.

## Installation Notes

- If you already have an official Lawnchair build installed (`app.lawnchair`), uninstall it first because this build uses a different signing key.
- Enable **Install unknown apps** for your browser or file manager if prompted by ColorOS.
- Verify the download checksum with:
  ```bash
  sha256sum Lawnchair-Lite-16-Dev.apk
  ```
