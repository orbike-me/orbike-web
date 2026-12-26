# Hosting on Cloudflare Pages

GitHub Actions builds the site and sends it to Cloudflare Pages. Without the secrets the workflow only tests and builds, so it also works in a fork.

1. **Token:** Cloudflare › My Profile › API Tokens › Create Custom Token, with the permission Account › Cloudflare Pages › Edit.
2. **Secrets:** GitHub › Settings › Secrets and variables › Actions: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never put the values in the code or in an issue.
3. **Deployment:** every change in `main` goes live. A pull request from a branch in this repository gets a preview address.
4. **Domain:** `orbike.me` is connected in Workers & Pages › `orbike` › Custom domains. `www.orbike.me`, plain `http` and the old address `orbike.pages.dev` redirect to it.
5. **Search engines:** `PUBLISHED` in `src/i18n/config.ts`. `false` asks them to stay out.

**Films:** Cloudflare Pages does not send parts of a file, and without that films cannot be rewound and Safari may refuse to play them. The function `functions/media/[file].ts` does it. It is limited to `/media/*.mp4` in `public/_routes.json`, and every request for a film counts towards the daily limit of function calls.

**Forms:** the forms on `/make-a-film/` send files to `functions/api/submissions`, which puts them into the private R2 bucket `orbike-submissions`. `wrangler.toml` connects the bucket; what it sets can no longer be changed in the dashboard. Keys, storage rules and daily work: [SUBMISSIONS.md](SUBMISSIONS.md).

## Security headers

`public/_headers` holds the fixed headers. `scripts/csp.ts` runs after the build and adds a Content-Security-Policy to every page: only files from this site and the hashes of the scripts Next.js puts into that page. Do not use inline `style` attributes, the build stops on them. A new outside source, such as an embedded player, has to be added in that script; `EXTRA` there lets the captcha load on `/make-a-film/` only. The app prototype has a looser rule for styles and Google Fonts.

HSTS (`Strict-Transport-Security`) grows in steps: one week from 23 December 2026, then one month, then one year. `includeSubDomains` and `preload` are left out on purpose: preload is hard to undo.

Check: https://developer.mozilla.org/en-US/observatory/analyze?host=orbike.me
