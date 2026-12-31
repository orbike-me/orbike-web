# Translate orbike.me

One file holds every text of [orbike.me](https://orbike.me). Add that file in your language and the rest happens by itself: a test site, the menu entry with its pictogram, the addresses, the entry for search engines. You do not need to write code or install anything.

Languages so far: Arabic, Chinese, French, German, Italian, Polish, Russian and Spanish. Those versions were written with the help of AI, so corrections from people who speak the language are very welcome.

## A new language in four steps

1. **Take the file.** Download [orbike.pot](https://orbike.me/orbike.pot) and open it in [Poedit](https://poedit.net) (free, Windows, macOS, Linux), choose “Create new translation” and your language. A plain text editor works too.
2. **Translate.** Write your text under the English one. In a text editor it looks like this:

   ```po
   #. Home page: https://orbike.me/
   #: home.hero.lab
   msgid "Lean the Orbike"
   msgstr "Pochyl Orbike"
   ```

   Change only what is between the quotation marks after `msgstr`. You can stop at any point: what is missing stays in English.
3. **Name it after the language:** the two-letter code and `.po`, for example `pt.po` for Portuguese or `sv.po` for Swedish ([list of codes](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes)). Add the country only when it matters: `pt-BR.po`.
4. **Send it.** Open [the upload page](https://github.com/orbike-me/orbike-web/upload/main/translations), drop the file there and choose “Propose changes”, then “Create pull request”. GitHub makes a copy of the project for you on the way.

A comment then appears in your pull request with the address of a **test site in your language** and a list of things to correct. It usually takes a few minutes. If this is your first contribution to the project, write a comment in the pull request, for example the name you want to be listed under: that starts the test site. Without a comment it starts by itself within a few hours. To change something, upload the file again to the same branch: the test site and the comment follow.

No GitHub account? Send the file on [Discord](https://discord.gg/kVjJN4uqZz) and we will add it with your name.

## Correct an existing translation

Open the file of the language in this folder, click the pencil, change the text after `msgstr` and propose the change. Every translated page also has a link at the bottom, “Improve this translation”, that opens the right file.

Before you start on something big, look at the [open pull requests](https://github.com/orbike-me/orbike-web/pulls) so that two people do not translate the same thing.

## The standard

### Keep as it is

| What | Example |
| --- | --- |
| Names | Orbike, Visaroy, Higgsfield, Seedance, Discord, `#your-films`, ESP32-S3 |
| Addresses in ( ) | `[the guide](https://…)`: translate “the guide”, leave the address |
| Words in { } | `{number}`, `{title}`: the site fills them in. You may move them |
| Digits | 0 to 9 in every language. Use your own decimal sign: 0.3 g, 0,3 g |

Do not add web addresses, HTML or line breaks. A text that breaks one of these rules is not shown, the English one stays in its place, and the report tells you which line it is.

You will not find single numbers such as “1.66 m” or “3,924” and dates in the file. The site writes them the way your language does.

### Write for people

- Translate the meaning, not the words. If a sentence sounds translated, write it again.
- Use short, plain sentences and the everyday word. Explain nothing that the English text does not explain.
- Talk to the reader the way you would to somebody you just met at a workshop: informal where your language allows it (tu, du, ty), respectful everywhere.
- Choose wording that fits everyone, whatever their gender, where your language makes that possible.
- Do not make the text sound more certain. “Not calculated”, “nobody has printed it yet” and “estimate” are there on purpose.
- Menu items and buttons have little room. Keep them about as long as the English ones; the notes in the file say which texts are menu items.
- Descriptions of pictures (the notes say so) are read aloud to people who cannot see them. Say what is in the picture.
- Follow the typography of your language: quotation marks, spaces before punctuation, capital letters in titles.

### Words that matter

These words come back everywhere. Choose one word for each and stay with it.

| English | What it is |
| --- | --- |
| rider | the person on the vehicle, who leans and pedals |
| lean | the rider and the seat tilting into a turn, like on a bike |
| steering | the front wheels turning left and right |
| sphere | the round cover over a pair of wheels. It does not roll, only the light on it moves |
| cradle | the frame with the seat, cranks and handlebar that leans as one piece |
| shaft | the round bar the cradle turns on, or the one that carries the power of the pedals |
| cam | the shaped plate that lifts the seat when it leans |
| cockpit | the place on the handlebar with the tablet and the phone |
| concept film | a film that shows the idea and the look. Nothing in it has been built |
| build log | a short diary of the project, every two weeks |

### AI and machine translation

You may use them for a first draft. Read every sentence yourself before you send the file and say in the pull request that you used them ([AI policy](https://github.com/orbike-me/.github/blob/main/AI_POLICY.md)). If you do not speak the language, please do not send a translation into it.

### Your name

People who translate are listed in [CONTRIBUTORS.md](https://github.com/orbike-me/.github/blob/main/CONTRIBUTORS.md) under the name or nickname they choose. Tell us which one in the pull request. Translation programs write your name and e-mail address at the top of the file; the site removes them after the file is accepted, but the pull request stays public, so delete them first if you do not want to show them.

Translations are published under [CC BY-SA 4.0](../LICENSES/CC-BY-SA-4.0.txt), like the English texts.

## What happens by itself

| When | What |
| --- | --- |
| You open or change a pull request | A test site is built with your file and a comment shows its address and the report |
| A maintainer accepts it | The language is online a few minutes later at `orbike.me/<code>/`, on every page |
| At least 80% of the texts are translated | The language appears in the menu, in the sitemap and in search engines. Before that its pages work, but only for those who know the address |
| An English text changes | The site shows the new English text until somebody translates it. The old translation stays in the file, marked `fuzzy`. Look at it, correct it and remove the line `#, fuzzy` |
| A new English text appears | It is added to every file with an empty `msgstr` |

The language in the menu, its name, the direction of writing and the pictogram come from the name of the file. The country for the colours of the pictogram is the one most speakers live in; it can be changed in [`src/i18n/languages.ts`](../src/i18n/languages.ts).

## For developers

```bash
npm ci
node scripts/translations.ts check translations/pt.po   # the same report as in the comment
node scripts/translations.ts update                     # brings all files in line with the English texts
npm run dev                                             # http://localhost:3000/pt/
```

The files are [gettext PO](https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html), one entry per text, without plural forms and contexts. The English text is the key, so an outdated translation can never appear next to a changed original. The code is in [`src/i18n/`](../src/i18n) and the test site in [`translation-preview.yml`](../.github/workflows/translation-preview.yml).

The prompt on [Make a film](https://orbike.me/make-a-film/) and the [app prototype](https://orbike.me/demo/app/) stay in English for now. Want to change that? [Open an issue](https://github.com/orbike-me/orbike-web/issues).
