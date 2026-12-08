# Tripare AI — Dog Breed Explorer

An offline-first mobile application built with React Native and TypeScript for discovering dog breeds, exploring their characteristics, filtering results and saving favorites. The Android screenshots demonstrate 283 breeds across 9 groups, light and dark themes, breed details, a photo gallery and cached-data browsing.

## Quick Start

### Prerequisites

- Node.js and npm compatible with React Native 0.84.1.
- Android SDK, JDK and a connected Android device or emulator.
- For iOS: macOS, Xcode and CocoaPods.

```bash
npm install
cp .env.example .env
npm run ios # or npm run android
```

On Windows PowerShell:

```powershell
npm install
Copy-Item .env.example .env
npm run android
```

The native source folders are included as a manual scaffold. See [NATIVE_SETUP.md](NATIVE_SETUP.md) for setup details. If native folders need regeneration, use `bootstrap-native.ps1` on Windows or `bootstrap-native.sh` on macOS after backing up local native changes. For iOS, run `cd ios && pod install` before launching, then return to the project root.

The API is public and requires no API key. The `.env` file is informational; the API URL is currently fixed in code. The setup target is under three minutes on a preconfigured machine with cached dependencies; first-time native builds may take longer. This target has not been benchmarked.

If the Android build references a missing `android/app/debug.keystore`, generate a local testing key from the project root:

```bash
keytool -genkeypair -v -storetype JKS -keystore android/app/debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
```

This key is for local testing only, not production signing.

## Application Screenshots

### Breed Explorer — Light and Dark Mode

| Light Mode | Dark Mode |
| :---: | :---: |
| <img src="docs/screenshots/screenshot5.jpeg" width="260" alt="Light mode breed list" /> | <img src="docs/screenshots/screenshot6.jpeg" width="260" alt="Dark mode breed list" /> |

### Advanced Filters and Breed Traits

| Filter Interface | Breed Traits |
| :---: | :---: |
| <img src="docs/screenshots/screenshot7.jpeg" width="260" alt="Breed filter interface" /> | <img src="docs/screenshots/Traits.jpeg" width="260" alt="Breed traits" /> |

### Photo Gallery and Offline Mode

| Photo Gallery | Offline Mode |
| :---: | :---: |
| <img src="docs/screenshots/screenshot3.jpeg" width="260" alt="Breed photo gallery" /> | <img src="docs/screenshots/screenshot1.jpeg" width="260" alt="Offline cached data banner" /> |

## Architecture Overview

The presentation layer uses React Native, TypeScript and React Navigation to separate breed browsing, filtering, favorites and detail screens. FlashList renders grouped breed records using list virtualization. Search and filters operate on locally available data, while the interface provides light and dark themes and synchronization status indicators.

The data layer uses Axios to fetch breed and group records from Dog API v2 with bounded retries. API records are normalized by identifier and exposed through a centralized Zustand store. AsyncStorage persists breed snapshots and favorites so previously synchronized data can be accessed without an active connection.

On startup, the application hydrates its local cache before initiating network synchronization. NetInfo detects connectivity changes and triggers synchronization when the connection becomes available. Cached data remains available when requests fail, and detail screens read from the same shared store. Missing API fields are displayed with fallback labels rather than invented values.

### Data Flow — API → Cache → UI

```mermaid
flowchart TD
    API[Dog API v2] --> HTTP[Axios requests and retries]
    HTTP --> N[Normalize breed and group records]
    N --> Z[Zustand store]
    Z --> C[AsyncStorage persistent cache]
    C -->|Startup hydration| Z
    Z --> UI[React Native UI and FlashList]
    NET[NetInfo connectivity] --> HTTP
    UI -->|Manual refresh| HTTP
```

## Key Technical Decisions

| Technology | Purpose and rationale |
| --- | --- |
| React Native + TypeScript | Shared mobile codebase with typed data and navigation contracts. |
| Zustand | Lightweight centralized state management, normalized records and selective subscriptions without Redux boilerplate. |
| AsyncStorage | Simple persistent key-value storage suitable for cached JSON snapshots and favorites. No separate database server is required. |
| Axios | Centralized HTTP configuration, timeouts and retry handling. |
| NetInfo | Connectivity monitoring and automatic synchronization on reconnection. |
| FlashList | Virtualized list rendering to reduce unnecessary mounted rows. |
| React Navigation | Native stack navigation and typed screen parameters. |

### State Management

Zustand keeps breed records, group mappings and synchronization status in one shared store. Normalizing records by ID simplifies detail lookup and avoids duplicate records. Screen-specific UI state remains local where appropriate.

### Database Choice

AsyncStorage was selected for its simple integration and suitability for a small read-oriented dataset. It supports persistence across application restarts. It is a key-value cache rather than a relational database; larger datasets may benefit from SQLite or chunked storage to reduce serialization and platform storage limits.

### Offline Sync Strategy

1. Hydrate persisted breed data and favorites on startup.
2. Render available cached records immediately after hydration.
3. Monitor connectivity using NetInfo.
4. Fetch groups and paginated breed records when online, with bounded retries.
5. Normalize records by ID and update the shared store and persistent snapshot.
6. Retain available cached data if a request fails and show the synchronization status.
7. Retry on reconnection or manual refresh.

Persistent detail updates, partial-page recovery and bounded disk image caching should be verified against the final implementation. Offline availability of every gallery image is not guaranteed.

## Performance Report

| Metric | Assignment target | Observed / measured result |
| --- | --- | --- |
| Breed records | 283 | 283 displayed in supplied screenshots |
| Breed groups | 9 | 9 displayed in supplied screenshots |
| Cached startup | < 3 seconds | Pending measurement |
| Memory usage | < 150 MB | Pending measurement |
| Scrolling and interaction FPS | 60 FPS | Pending measurement |
| JavaScript bundle size | Breakdown recorded | Pending measurement |
| Release APK size | Recorded | Pending measurement |

### Bundle Size Breakdown

Generate a production JavaScript bundle from the project root (PowerShell):

```powershell
New-Item -ItemType Directory -Force performance/assets
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output performance/index.android.bundle --assets-dest performance/assets --sourcemap-output performance/index.android.bundle.map
Get-Item performance/index.android.bundle | Select-Object Name, Length
npx source-map-explorer performance/index.android.bundle performance/index.android.bundle.map --html performance/bundle-report.html
```

The bundle analyzer requires a compatible source map. Record the actual breakdown and release APK size after successful generation.

### Profiling Evidence

Capture the following on a physical Android device using a release or appropriately profileable build:

- Full 283-breed dataset list scrolling profiler screenshot (virtualized list, not 283 simultaneously mounted rows).
- Memory usage screenshot, including peak memory and measurement type.
- FPS or frame timing during scrolling, filtering and detail navigation.
- Bundle size breakdown report or screenshot.

Save the evidence under `docs/performance/` and link the actual files here once captured. No profiling screenshots or numerical results have been supplied for this report yet.

See [PERFORMANCE.md](docs/PERFORMANCE.md) for additional profiling documentation.

## Testing

```bash
npm test
npm run typecheck
```

Verify online synchronization, offline restart, reconnection, search, applied filters, favorites persistence and gallery navigation. Test results and iOS build verification have not been supplied.

## Additional Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Technical decisions](docs/DECISIONS.md)
- [Performance report](docs/PERFORMANCE.md)
- [Native setup](NATIVE_SETUP.md)

## Known Limitations and Verification

- Some breed size and image attribution fields are unavailable in the supplied screenshots. Verify API field mapping, units and attribution.
- Confirm pagination completeness, partial-page recovery, detail persistence and size-limited image caching in the final source.
- Capture applied-filter results in addition to the filter interface.
- Confirm release build, startup time, memory, FPS and bundle measurements before claiming performance targets are met.

## Data Source

Breed and group data are provided by [Dog API v2](https://dogapi.dog/docs/api-v2). Image attribution should be retained wherever supplied by the API.
