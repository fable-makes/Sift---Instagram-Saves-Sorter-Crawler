SIFT v3.11.22 — Sync Visual Restoration & Scroll Latency

Contents
- Sift-Saved-Sorter-v3.11.22.user.js: Tampermonkey userscript for Instagram.
- Sift-Library-v3.11.22.html: standalone saved library with crawler companions.
- Sift-Sync-Lab-Preview-v3.11.22.html: developer preview with the restored v3.11.18 Sync Lab panel and visual effects.

Changes
- Restores the v3.11.18 sync visual treatment: page dimming, animated ROI corner brackets, scan sweeps, OCR-style metadata boxes, token highlights, crosshairs, data trails and particles.
- Uses the same sync visual layer in the live Instagram userscript and standalone library. It starts on Saved-feed sync and stops when the real sync finishes.
- Reduces scroll latency by moving the painted crawler canvases immediately via compositor transforms and coalescing simulation-space shifts to one animation frame.
- Reduces viewport-return hesitation while preserving a natural short delay.
- Replaces the Instagram bottom-left controls with a compact responsive dock, clearer active states and consistent control sizing.
- Keeps the Sync Lab admin panel preview-only.

Install
1. Disable the previous Sift userscript in Tampermonkey.
2. Install the v3.11.22 userscript.
3. Ensure only one Sift userscript is enabled, then reload Instagram.

The sync overlay uses simulated OCR labels for visual presentation; it does not alter saved post images or perform OCR.
