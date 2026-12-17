# Glass surfaces across all project presentations

The owner approved the transparent collection panels and requested the same treatment for every project's internal panels. The shared project page now loads a single scoped glass stylesheet after all presentation styles, covering all 20 existing projects and future projects rendered through the same template.

Large chapter, facts, related-work and contact panels use a separate non-interactive background layer with a 3 px backdrop blur (2 px on small screens). Cover frames, nested fact/variant cards, magazine chapter links/reader/originals, and Outdoor campaign headers use transparent fills with an 8 px backdrop blur (5 px on small screens). Borders are neutral and subtle. Brand/flavour UI headings and explanatory text use the site's light text colours for contrast. Original images, brand colour swatches, mockup scenes, video canvases, covers and gallery files remain unchanged; text and images retain full opacity and no blur filter.

The embedded magazine reader has transparent chrome so the parent star field remains visible. Its standalone route and fullscreen mode retain their dark reading canvas. Modal artwork/zoom viewers retain their reading scrims and existing close/drag behaviour. No page animation, publication date, project record, classification or sorting changed.

Validation: all 20 projects at 1440, 390 and 320 px; transparent computed backgrounds, correct responsive backdrop blur, unfiltered text/images and no horizontal overflow. Representative desktop/mobile screenshots reviewed for generic galleries, brand chapters, flavour presentations, Outdoor and the magazine. Gallery navigation/close, Outdoor mockup toggle and video playback, magazine page flip/index/zoom, standalone/fullscreen reading and reduced-motion mode pass. Existing admin checks (14) and sorting checks (4) pass. Private browser evidence: `/workspace/project-glass-checks/`.

Public cache hashes and the magazine asset manifest are updated. No new project is being published; the project queue is unchanged.
