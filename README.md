# Tripare Dog Breeds — starter
Native folders are NOT bundled: registry access was unavailable during creation. Generate the matching official template using `powershell -ExecutionPolicy Bypass -File bootstrap-native.ps1` on Windows or `bash bootstrap-native.sh` on macOS. Then run `npm install`, copy `.env.example` to `.env` (informational; API URL currently fixed in code), and `npm run android`. On macOS install CocoaPods dependencies (`cd ios && pod install`) before `npm run ios`. Requires a configured native SDK and internet. Run `npm test` and `npm run typecheck`.

## Architecture
Axios fetches pages sequentially with bounded retries. Zustand exposes normalized records; AsyncStorage persists the last complete snapshot. NetInfo triggers sync after hydration. FlashList renders group headers and breed rows; detail tabs read the same store.

API → normalized cache → Zustand → UI. See docs for decisions and outstanding work.

## Before submission
Verify actual API field shapes, units, pagination and image attribution; current mapping is provisional. Implement bounded disk image caching and list thumbnails, persist detail updates, improve partial-page recovery, and add per-feature boundaries. Capture real screenshots (light/dark, filters, traits, gallery, offline) and measure release FPS, memory and bundle size. No device build or tests were run here.


Native source folders are included as an unverified manual scaffold. See NATIVE_SETUP.md for prerequisites and limitations.
