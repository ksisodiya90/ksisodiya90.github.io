# Lawnchair Lite (Custom Build)

Lightweight custom build of Lawnchair (`16-dev`) with heavy subsystems stripped out, lossless APK compression applied, ColorOS 17 gesture fixes, and Shizuku / Device Admin double-tap-to-sleep (without requiring AccessibilityService).

## Download

- **Direct Raw APK Download (arm64-v8a):** [Download `Lawnchair-Lite-16-Dev-arm64-v2.apk` (10.27 MB)](https://raw.githubusercontent.com/ksisodiya90/ksisodiya90.github.io/main/lawnchair-lite/Lawnchair-Lite-16-Dev-arm64-v2.apk)
- **GitHub Pages Mirror:** [Download via `ksisodiya90.github.io`](https://ksisodiya90.github.io/lawnchair-lite/Lawnchair-Lite-16-Dev-arm64-v2.apk)

## Build Details

| Property | Value |
| --- | --- |
| **File** | `Lawnchair-Lite-16-Dev-arm64-v2.apk` |
| **App Name** | `Lawnchair Lite` |
| **Package ID** | `app.lawnchair.lite` *(installs side-by-side with official `app.lawnchair`)* |
| **Version** | `16.Dev.(438e1d6)` (`versionCode: 1600020100`) |
| **Build Type** | Release (R8 minified, resource-shrunk, `optipng` + Zopfli lossless compressed, 16 KB aligned) |
| **Size** | **10.27 MB** (`10,767,835` bytes — down from `15.80 MB`, `-35%`) |
| **Android SDK** | Min Android 8.0 (API 26) / Target Android 16 (API 36) |
| **ABI** | `arm64-v8a` |
| **Signing** | 2048-bit RSA Release Certificate (`CN=Lawnchair Lite`, APK Signature Schemes **v2 + v3**) |
| **APK SHA-256** | `4ab93f0b1d39c7a44e34c0e58ee4631c5ceba5e82ffec0c976fa776afa442312` |
| **Cert SHA-256** | `35d5d653103ce9e4adc47c6832f12e0bd86942591dcca2a35f2b78de890dda9b` |

## What's Changed

### Play Protect Clean Permissions + Double-Tap-to-Sleep
- **Removed Play Protect Enhanced Fraud Protection triggers:** Removed `BIND_ACCESSIBILITY_SERVICE`, `BIND_NOTIFICATION_LISTENER_SERVICE`, and leftover `MANAGE_EXTERNAL_STORAGE` from the manifest so sideloading from Chrome/Downloads isn't hard-blocked by Google Play Protect.
- **Double-Tap-to-Sleep via Shizuku + Device Admin:** Replaced Accessibility-based sleep with **`SleepMethodShizuku`** (sends `KEYCODE_SLEEP` via Shizuku's shell UID — locks instantly while preserving fingerprint/face unlock) with **`SleepMethodDeviceAdmin`** as automatic fallback when Shizuku isn't active.

### Size & Compression Optimizations (15.80 MB → 10.27 MB)
- **English-only resource table (`localeFilters = ["en"]`)** — Shrunk uncompressed `resources.arsc` from `4.68 MB` → `0.96 MB` (`-3.72 MB`).
- **`arm64-v8a` single ABI** — Removed unused `x86`, `x86_64`, and `armeabi-v7a` native libraries (`-1.45 MB`).
- **Lossless post-build optimization** — Optimized non-9patch PNGs via `optipng` (`-36 KB`, pixel-identical verified) and recompressed `classes*.dex`, XMLs, fonts, and assets via **Zopfli DEFLATE** (`-301 KB` vs zlib `-9`), while keeping `resources.arsc` and `.so` libraries uncompressed and 16 KB page-aligned.

### Removed for a Lighter Package
- **Universal Search** — Removed web, contacts, files, settings, and `fuzzywuzzy` search providers; replaced with a lightweight local app-name filter (`SimpleAppSearchAlgorithm`).
- **On-Device App Predictions** — Removed prediction providers, settings screens, and drawer/hotseat suggestion rows.
- **Monet Color Engine** — Removed `kdrag0n/colorkt` and dynamic Monet palette generation; replaced with a static tonal color scheme.
- **Gesture & Taskbar Tutorials** — Removed onboarding gesture tutorials, Taskbar education tooltips, raw animation assets, and `airbnb-lottie`.

### Added for Oppo / ColorOS 17
- **ColorOS ROM Detection Fix** — Updated ColorOS detection to check `ro.build.version.oplusrom` and `ro.oplus.version`.
- **Shizuku Gesture-Delay Fix** — Integrated an optional Shizuku-powered gesture gate to fix choppy swipe-up home/recents transitions and tap delays on ColorOS 17.

## Setup on Oppo / ColorOS 17

1. Install **Shizuku** on your Oppo phone and start it using **Wireless Debugging** (*Settings → Additional Settings → Developer Options → Wireless Debugging*).
2. Set **Lawnchair Lite** as your default Home app (*Settings → Apps → Default apps → Home app*).
3. Open **Lawnchair Settings → Experimental Features → ColorOS gesture delay fix**, turn it on, and tap **Allow** on the Shizuku permission prompt.
4. For **Double-tap-to-sleep**: Open **Lawnchair Settings → Gestures → Double tap → Sleep**. With **Sleep mode** set to *Automatic* (or *Shizuku*), it uses Shizuku automatically (keeping fingerprint unlock working) and falls back to Device Admin if Shizuku isn't running.
5. *(Recommended)* In Oppo App Info for both Lawnchair Lite and Shizuku, enable **Allow background activity**.
