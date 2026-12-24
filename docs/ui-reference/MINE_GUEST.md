# Mine guest measured reference

Web commit: `28e1a8518d48ccf1bf20c464fe2c096d1b395609`. Source: successful offline browser measurement, 390 and 430 CSS px. See `src/ui/reference/mineGuest.reference.json` and `mineGuestTokens.ts`.

Use these tokens as inputs to native layout, not absolute screen coordinates. Respect safe areas and responsive widths. Do not apply guest light-mode colors to dark mode or infer authenticated layouts. CSS px are reference units; compare native logical units at matching viewport. Font family declaration is not proof of installed native font. Preserve real icons and interactions. No API, runtime or OTA changes in this stage.

Before migration, inspect current Web commit for changes and regenerate measurements when relevant. Compare actual native screenshots against the supplied reference. No device verification yet.
