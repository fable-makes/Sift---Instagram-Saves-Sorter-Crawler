# Sift ❉

A local-first organiser for your Instagram saved posts, with a visual library and three procedural crawler companions.

Sift brings your saved posts into a searchable, collection-based library and adds a small cast of curious companions — Pip, Mote and Rook — that explore the saved grid and respond to sync activity.

> **Current baseline:** v3.11.22 · Sync Visual Restoration  
> **Status:** Experimental personal project. Instagram's interfaces and private APIs can change without notice.

## What’s included

- **Instagram userscript** — a Tampermonkey userscript that reads the signed-in account’s saved feed and provides Sift’s organiser interface.
- **Standalone library** — a local HTML library for browsing and organising saved posts.
- **Sync Lab preview** — a development preview for inspecting crawler behaviour and the sync visual system.
- **Crawler companions** — Pip, Mote and Rook, each with distinct movement and interaction behaviours.

## v3.11.22 highlights

- Restores the sync presentation: page dimming, ROI brackets, scan sweeps, crosshairs, metadata cards, token highlights, telemetry links and data particles.
- Shares the sync visual layer across the live Instagram userscript and standalone library.
- Starts the sync treatment with the Saved-feed sync task and stops it when that sync completes.
- Improves scroll responsiveness with compositor-assisted canvas movement and frame-coalesced simulation updates.
- Keeps the Sync Lab developer panel in the preview rather than exposing it as a live Instagram control.

The OCR-style labels in the sync treatment are simulated visual details; they do not perform OCR or modify saved media.

## Getting started

### Install the userscript

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open `userscript/Sift-Saved-Sorter.user.js`.
3. Choose **Install** in Tampermonkey.
4. Disable older Sift/IG Saved Sorter userscripts so only one version runs.
5. Open or reload Instagram and navigate to your Saved area.

### Use the standalone library

Open `library/Sift-Library.html` in a modern desktop browser. The library is a standalone HTML document; no build step is required.

### Inspect the preview

Open `preview/Sift-Sync-Lab-Preview.html` to inspect the development preview and Sync Lab controls.

## Project structure

```
.
├── README.md
├── CHANGELOG.md
├── docs/
│   └── ARCHITECTURE.md
├── userscript/
│   └── Sift-Saved-Sorter.user.js
├── library/
│   └── Sift-Library.html
├── preview/
│   └── Sift-Sync-Lab-Preview.html
└── releases/
    └── v3.11.22/
        └── Sift-v3.11.22-Sync-Visual-Restoration.zip
```

## Data, privacy and safety

- Sift is designed around the Instagram account already signed in to your browser.
- The userscript uses browser userscript storage and Sift's local saved-post data stores to retain its organiser state.
- The standalone library is intended to run locally in your browser.
- Do not commit exported saved-post data, browser profiles, cookies, session tokens, credentials, or personal account information to this repository.
- Review userscript permissions and source code before installing or updating it.
- Sift is an independent project and is not affiliated with, endorsed by, or sponsored by Instagram or Meta.

Instagram may change its web application, endpoints or access controls at any time. Compatibility is not guaranteed.

## Development notes

This repository tracks the source files and release history for Sift. The userscript and standalone library are currently distributed as self-contained files; they do not require a package manager or compilation step.

When making changes, preserve existing local data and collection assignments. Avoid storage resets or schema migrations unless explicitly required, versioned and accompanied by a safe migration path.

See [CHANGELOG.md](CHANGELOG.md) for release notes and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for a high-level overview.

## License

No open-source license has been added yet. Unless a license is added, all rights are reserved by the copyright holder; do not assume the code is licensed for reuse or redistribution.
