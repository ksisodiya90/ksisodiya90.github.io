# Lawnchair Lite (Custom Build)

Lightweight custom build of Lawnchair (`16-dev`) with heavy subsystems stripped out, lossless APK compression applied, and ColorOS 17 gesture navigation fixes included.

## Download

- **Direct Raw APK Download (arm64-v8a):** [Download `Lawnchair-Lite-16-Dev-arm64.apk` (10.28 MB)](https://raw.githubusercontent.com/ksisodiya90/ksisodiya90.github.io/main/lawnchair-lite/Lawnchair-Lite-16-Dev-arm64.apk)
- **GitHub Pages Mirror:** [Download via `ksisodiya90.github.io`](https://ksisodiya90.github.io/lawnchair-lite/Lawnchair-Lite-16-Dev-arm64.apk)

## Build Details

| Property | Value |
| --- | --- |
| **File** | `Lawnchair-Lite-16-Dev-arm64.apk` |
| **App Name** | `Lawnchair Lite` |
| **Package ID** | `app.lawnchair.lite` *(installs side-by-side with official `app.lawnchair`)* |
| **Version** | `16.Dev.(438e1d6)` (`versionCode: 1600020100`) |
| **Build Type** | Release (R8 minified, resource-shrunk, `optipng` + Zopfli lossless compressed, 16 KB aligned) |
| **Size** | **10.28 MB** (`10,784,275` bytes — down from `15.80 MB`, `-35%`) |
| **Android SDK** | Min Android 8.0 (API 26) / Target Android 16 (API 36) |
| **ABI** | `arm64-v8a` |
| **Signing** | 2048-bit RSA Release Certificate (`CN=Lawnchair Lite`, APK Signature Schemes **v2 + v3**) |
| **APK SHA-256** | `ff7c9ffab9f1ab61b0520113f3e057a711cce391919e77a35f699708563da478` |
| **Cert SHA-256** | `35d5d653103ce9e4adc47c6832f12e0bd86942591dcca2a35f2b78de890dda9b` |

## What's Changed

### Size & Compression Optimizations (15.80 MB → 10.28 MB)
- **English-only resource table (`localeFilters = ["en"]`)** — Shrunk uncompressed `resources.arsc` from `4.68 MB` → `0.96 MB` (`-3.72 MB`).
- **`arm64-v8a` single ABI** — Removed unused `x86`, `x86_64`, and `armeabi-v7a` native libraries (`-1.45 MB`).
- **Lossless post-build optimization** — Optimized non-9patch PNGs via `optipng` (`-36 KB`, pixel-identical verified) and recompressed `classes*.dex`, XMLs, fonts, and assets via **Zopfli DEFLATE** (`-302 KB` vs zlib `-9`), while keeping `resources.arsc` and `.so` libraries uncompressed and 16 KB page-aligned.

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
2. Set **Lawnchair Lite** as your default Home app (*Settings → Apps → Default apps → Home app*).
3. Open **Lawnchair Settings → Experimental Features → ColorOS gesture delay fix**, turn it on, and tap **Allow** on the Shizuku permission prompt.
4. *(Recommended)* In Oppo App Info for both Lawnchair Lite and Shizuku, enable **Allow background activity** so the service stays active.

## Installation Notes (Oppo / ColorOS 17)

- Uses package ID `app.lawnchair.lite`, so it no longer conflicts with an existing official `app.lawnchair` install.
- Enable **Install unknown apps** for your browser/file manager when prompted.
- If ColorOS security scan / Google Play Protect shows a warning for an unrecognized custom release key, tap **More details → Install anyway** (or **Install without scanning** in ColorOS).
- Verify checksum:
  ```bash
  sha256sum Lawnchair-Lite-16-Dev-arm64.apk
  ```
