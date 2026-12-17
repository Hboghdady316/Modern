# Transparent collection surfaces

The owner requested clear, lightly frosted collection panels and project cards, so the animated background stays visible while labels remain readable.

The Work collection panel has no coloured fill. A separate, non-interactive background layer supplies a 3 px blur, reduced to 2 px on small screens. Keeping this layer separate allows the project cards to blur their own backdrop. Shared project cards and category project rows also have transparent fills, with 8 px backdrop blur (5 px on small screens) and subtle neutral borders. Image letterboxing is transparent; the artwork itself is unchanged. Text and images retain full opacity and receive no blur filter.

The page-entry fade now uses backward filling instead of retaining its final opacity layer. The visual fade remains the same, but the completed animation no longer prevents backdrop filters from sampling the moving star field. Native navigation transitions and reduced-motion preferences are preserved.

Verified at 1648, 390 and 320 px: visible background motion, transparent surfaces, sharp labels, grid/list switching, search and empty states, category and sorting menus, project navigation, and category artwork previews. Reduced motion still disables the animated star field. Existing admin checks (14) and sorting checks (4) pass. Project content, media files, publication dates and collection ordering remain unchanged.

Only the three shared stylesheets and their public cache versions changed. Browser evidence is retained privately under `/workspace/collection-glass-checks/`.
