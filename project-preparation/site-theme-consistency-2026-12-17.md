# Shared website theme for the two Aman projects

Owner request: the two newest projects should use the website's own theme throughout the project name, page background and presentation interface.

Projects: `aman-outdoor-campaigns` and `aman-products-magazine`.

Removed Aman-specific page, heading, action, chip, fact and contact-panel colour overrides from the magazine presentation. It now inherits the existing shared rules in `project.css` and the site's animated title gradient. The magazine chapter links, reading canvas, thumbnail index, zoom panels and controls use the website's dark, purple and cyan interface palette.

Outdoor presentation panels inherit the standard project-panel colours. Campaign headings use the site's existing contact-panel gradient; supporting labels, mockup controls, video controls and progress use the shared website palette. Installation scenes, original white artwork backgrounds and black video presentation areas remain part of the media presentation.

The page images in the mirrored reader have their own compositing layer so that closing the native zoom dialog does not leave stale blank areas over the original page. Page-turning behaviour and artwork remain unchanged.

Verification: both projects' page background, title gradient, primary action, cover frame and panel styles match a standard portfolio project at 1440, 390 and 320 px. Mockup toggles, video play/pause, magazine navigation/zoom and the existing native gallery remain usable. Normal animated paper folding was checked separately. All 14 admin checks pass. All 113 published artwork, thumbnail, cover and motion files are byte-identical to the previous release; project content, ordering and publication timestamps are unchanged.

The stylesheet cache versions in the project shell and embedded reader are updated. No shared stylesheet, project renderer, original media or project data was changed.
