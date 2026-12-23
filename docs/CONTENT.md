# Adding content

Do not describe what anyone can see: no names of cities or countries, no "generated with AI", no remarks about the format. Write "city" and "concept film". Say what the picture does not show, for example that nothing has been built yet.

Write everything in English: texts in `src/content/en.ts`, and also words on pictures and in films.

- **Photo:** a WebP file up to 1600 px wide in `public/media/`, and an entry in `photos.items` (name without the extension, size, description).
- **Film:** added automatically, see [FILMS.md](FILMS.md).
- **New version:** an entry in `versions.items` with `image`, `alt`, `facts` and a date. Every version needs its own film, otherwise a test fails. Without a picture the page shows an empty frame with the text `versions.next`. The animation at the top of the page is the newest film called "Light on the spheres".
- **Support drawing:** the source for version 4 is `docs/graphics/v4-support.svg`. The page uses `public/media/v4-support.webp` and `v6-support.webp`.
- **Numbers in the interactive drawing:** constants in `src/lib/physics.ts` (`COM_HEIGHT` and others). Check them with every new version.
- **Build log:** an entry at the top of the list in `src/content/log.ts`, only after it is approved. Each entry has a permanent address, `/log/<number>/`. The Discord summary is sent by hand; the workflow does not announce it.
- **Get involved:** roles, plan and the author's story in `src/content/involved.ts`. An empty author text hides the section.
- **Report:** an entry in `reports.items` that states the conclusion. `file` is its name in `reports/` of orbike-me/docs and turns the title into a link.

Publish a picture or a film of a person only with that person's consent.
