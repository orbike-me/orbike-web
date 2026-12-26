# Forms on /make-a-film/

Two forms send files to us: **request** ("make the film for me": photos, scene, profile) and **film** (a finished film). The rules are in `src/lib/submissions.ts`, the texts in `src/content/make.ts`, the receiving side in `functions/api/submissions/[[path]].ts`.

## Where things go

Everything is stored in the private R2 bucket `orbike-submissions` (jurisdiction EU, no public address):

- `in/<number>/details.json`: what the sender wrote, the profile code and `status`. `uploading` means that the sender never finished; ignore it.
- `in/<number>/photo-1.jpg` … or `film.mp4`.
- `limits/`: empty counters for the daily limits. They hold a hash that changes every day, no addresses.

Two rules of the bucket delete `in/` after 90 days and `limits/` after one day. **The page promises these 90 days**, so change both together. Do not copy submissions into folders that anyone with a link can open, into this repository or into a chat.

Limits a day: 3 for one address, 20 requests and 10 films in all. A photo is drawn again in the browser, which also drops hidden data such as the place. A film may have 200 MB and travels in parts of 8 MiB, because Cloudflare refuses requests over 100 MB.

## When a request arrives

1. A message with the number appears in the private Discord channel. Open Cloudflare › R2 › `orbike-submissions` › `in/<number>`.
2. **Check the person.** Open the profile. Its description must contain the `code` from `details.json`, and its photos must show the same person as the photos sent. No code, an empty or new profile, an invented character, a celebrity or anyone who may be under 18: decline.
3. **Decide.** The owner of the project chooses which films we make.
4. **Make the film** with the prompt from `buildPrompt()` in `src/content/make.ts`, the photo as image 1 and the pictures of the reference pack as images 2 to 6. Check the cost before you start.
5. **Send it to the person first.** Publish only after they agree, as described in [COMMUNITY-FILMS.md](COMMUNITY-FILMS.md).
6. Write to people whose request we decline, too: the page says that we do.

The sender can delete everything with a private link (`/make-a-film/#delete=…`). When someone lost it, delete the folder `in/<number>` by hand and confirm.

## Settings

In Cloudflare › Workers & Pages › `orbike` › Settings › Variables and secrets, for Production, type Secret. They work from the next deployment on:

- `TURNSTILE_SECRET_KEY`: from Cloudflare › Turnstile › `orbike.me film forms`. Without it the forms answer that they are closed. The public half is `SITE_KEY` in `src/components/SubmitForm.tsx`.
- `SUBMISSIONS_WEBHOOK_URL`: webhook of a **private** Discord channel. Optional; without it nobody is told about new submissions. The message holds only the number.

Preview addresses of pull requests have no bucket, so their forms are closed.
