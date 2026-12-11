# Sift ❉ — Architecture overview

This document describes the current v3.11.22 distribution at a high level. It is not a complete internal API reference.

## Runtime surfaces

### Instagram userscript

The Tampermonkey userscript runs on Instagram pages and provides the live saved-feed integration, organiser controls and crawler overlay. It uses userscript storage APIs and maintains local Sift data stores.

### Standalone library

The library is a self-contained HTML application for browsing saved posts and collections outside the Instagram page. Its styles and scripts are embedded in the document.

### Sync Lab preview

The preview is a self-contained development surface for inspecting the crawler and sync presentation. Developer-only Sync Lab controls remain in this preview and are not part of the live Instagram control dock.

## Data handling principles

- Treat saved posts, collection assignments, rules and manual overrides as user data.
- Preserve existing data when updating the userscript or library.
- Make schema changes explicit and versioned.
- Never add cookies, session tokens, credentials or personal exports to source control.

## Sync presentation

The v3.11.22 sync layer is driven by the Saved-feed sync lifecycle. It layers visual feedback over the page, including ROI frames, scan sweeps, crosshairs, metadata-style overlays and data particles. OCR-style text is simulated visual content, not extracted text.

## Compatibility

Sift depends on the structure and behaviour of Instagram's web application. Selectors, page layouts and private endpoints may change. Test against the current Instagram interface before treating a release as production-stable.
