# Hosting on Cloudflare Pages

GitHub Actions builds the site and sends it to Cloudflare Pages. Without the secrets the workflow only tests and builds, so it also works in a fork.

1. **Token:** Cloudflare › My Profile › API Tokens › Create Custom Token, with the permission Account › Cloudflare Pages › Edit.
2. **Secrets:** GitHub › Settings › Secrets and variables › Actions: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never put the values in the code or in an issue.
3. **Deployment:** every change in `main` goes live. A pull request from a branch in this repository gets a preview address.
4. **Domain:** `orbike.me` is connected in Workers & Pages › `orbike` › Custom domains. `www.orbike.me`, plain `http` and the old address `orbike.pages.dev` redirect to it.
5. **Search engines:** `PUBLISHED` in `src/i18n/config.ts`. `false` asks them to stay out.

**Films:** Cloudflare Pages does not send parts of a file, and without that films cannot be rewound and Safari may refuse to play them. The function `functions/media/[file].ts` does it. It is limited to `/media/*.mp4` in `public/_routes.json`, and every request for a film counts towards the daily limit of function calls.

**Forms:** the forms on `/make-a-film/` send files to `functions/api/submissions`, which puts them into the private R2 bucket `orbike-submissions`. `wrangler.toml` connects the bucket; what it sets can no longer be changed in the dashboard. Keys, storage rules and daily work: [SUBMISSIONS.md](SUBMISSIONS.md).

## Test sites for translations

`.github/workflows/translation-preview.yml` builds a test site for every pull request that changes `translations/*.po`, also from a fork, at `translation-pr-<number>.orbike.pages.dev`, and writes one comment with the address and a report. It has no secrets while it works with the file: only the `.po` files are taken from the pull request, through the API and as text, and the code always comes from `main`. A second job with the Cloudflare token only uploads the finished site. It starts after the checks of a pull request. The checks of people who contribute for the first time wait for approval, so for them it starts after any comment in the pull request, or on a schedule, which GitHub runs only every few hours. To start it by hand: Actions › Translation preview › Run workflow, with the number of the pull request.

After every deployment "Build and deploy" also saves the updated files in `translations/`, see [the rules](../translations/README.md).

## Security headers

`public/_headers` holds the fixed headers. `scripts/csp.ts` runs after the build. It moves the scripts that Next.js writes into the pages to files and adds one Content-Security-Policy for the whole site: only files from this site. Do not use inline `style` attributes, the build stops on them. A new outside source, such as an embedded player, has to be added in that script. Only two kinds of pages have a rule of their own: `/make-a-film/` in every language, which loads the captcha, and the app prototype, which has a looser rule for styles and Google Fonts. Cloudflare allows 100 rules, so a new language must never need a new one.

HSTS (`Strict-Transport-Security`) grows in steps: one week from 23 December 2026, 30 days from 31 December 2026, one year from the end of January 2027. `includeSubDomains` and `preload` are left out on purpose: preload is hard to undo.

Check: https://developer.mozilla.org/en-US/observatory/analyze?host=orbike.me
