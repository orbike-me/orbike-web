<p align="center"><a href="https://orbike.me"><img src="docs/graphics/readme.jpg" alt="Orbike, a one-person pedal vehicle on two glowing spheres" width="800"></a></p>

# Orbike website

[![Build and deploy](https://github.com/orbike-me/orbike-web/actions/workflows/deploy-cloudflare.yml/badge.svg)](https://github.com/orbike-me/orbike-web/actions/workflows/deploy-cloudflare.yml) ![Next.js](https://img.shields.io/badge/Next.js-16-000) ![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6) [![Code: GPL-3.0](https://img.shields.io/badge/code-GPL--3.0-b5efff)](LICENSE) [![Content: CC BY-SA 4.0](https://img.shields.io/badge/content-CC_BY--SA_4.0-ee7a14)](LICENSES/CC-BY-SA-4.0.txt)

The source of [orbike.me](https://orbike.me), the website of Orbike: a one-person pedal vehicle with electric assist. The rider leans like on a bike, while four wheels stay flat on the road, hidden under two spheres covered in LEDs. Orbike is at the model stage; there is no physical prototype yet.

It is a static site in TypeScript (Next.js, React) with hand-written CSS. The interactive drawing on the page uses the same formulas as the engineering reports.

## Run it

You need Node.js 22.18 or newer.

```bash
npm ci
npm run dev    # http://localhost:3000
npm test       # formulas, film list, video requests, translations
npm run lint   # types
npm run build  # finished site in out/
```

## Where to change what

| What | Where |
| --- | --- |
| Texts, versions, photos, reports (English) | `src/content/en.ts` |
| Other languages | `translations/<language>.po` |
| Films (filled in automatically) | `src/content/films.json` |
| Discord, GitHub and other links | `src/content/links.ts` |
| Address of the site, search engines | `src/i18n/config.ts` |
| Formulas for lean, steering and the LED picture | `src/lib/physics.ts` |
| Prototype of the phone app | `public/demo/app/` |

More: [adding content](docs/CONTENT.md), [translations](translations/README.md), [films and Discord posts](docs/FILMS.md), [hosting](docs/HOSTING.md).

## Translate it into your language

[orbike.me](https://orbike.me) speaks English, Arabic, Chinese, French, German, Italian, Polish, Russian and Spanish. Add one file and it speaks yours: a test site opens by itself, no code needed. **[How to translate](translations/README.md)**

## Join in

Ideas, corrections and pull requests are welcome. Ask on [Discord](https://discord.gg/kVjJN4uqZz) or open an issue. The rules for contributing and the code of conduct are shared by all [Orbike repositories](https://github.com/orbike-me).

**No technical skills?** [Put yourself on an Orbike](https://orbike.me/make-a-film/): make a short film with your own photo, our pictures and your own scene, then [send us the link](https://github.com/orbike-me/orbike-web/issues/new?template=community-film.yml). See our films on [Higgsfield](https://higgsfield.ai/@prcznsk/projects/orbike). How we handle films from fans: [docs/COMMUNITY-FILMS.md](docs/COMMUNITY-FILMS.md).

## License

Copyright (C) 2026 [Visaroy](https://visaroy.com). Details: [NOTICE.md](NOTICE.md).

- **Code:** [GPL-3.0](LICENSE), version 3 only.
- **Content** (texts in `src/content/` and `translations/`, everything in `public/media/` and `public/discord/`, `docs/`): [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt). Credit it as "Orbike by Visaroy, https://orbike.me".

Designed by [Visaroy™](https://visaroy.com). This project is generated and assisted by AI.
