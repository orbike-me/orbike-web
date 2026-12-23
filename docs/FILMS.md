# Films and Discord

The workflow **New films** (`.github/workflows/films.yml`) looks for new or changed films every two hours. It converts them, adds them to the site, saves them in `main` and starts the deployment. To run it at once: Actions › New films › Run workflow. GitHub may start scheduled runs late or skip some.

## Accepted versions

Only films of versions accepted for publication are taken from Google Drive. The limit is `LAST_VERSION` in `scripts/films.ts`. Films of newer versions wait, and the run log says so. Raise the number after a version is accepted. Files put in `films/` by hand are not held back.

The Drive folder is a second safeguard: it is public and holds accepted films only. Working files stay in the private project folder, which this workflow cannot read.

## Where the films come from

1. **Google Drive:** the folders `v5`, `v6`, `v7` and so on in the public folder for accepted films. Copy a film there only after it is accepted. Needs the secrets `GOOGLE_API_KEY` and `DRIVE_FOLDER_ID`.
2. **The folder `films/` in this repository.** Needs no key. The workflow removes the file from there once the film is on the site.

File names: `orbike-v6-name.mp4` or `orbike-film-v6-name.mp4`. Names with `film-1`, `proba`, `test`, `draft`, `robocza` or `czesc` are working material and are skipped.

The film with `"main": true` in `src/content/films.json` comes first and is the largest. New films go after it. To change the main film, move its line to the top and move the mark.

The same name with new content replaces the film on the site. Deleting a file from Drive does not remove the film from the site.

## Title and description

Some camera views have ready titles (`VIEWS` in `scripts/films.ts`). For other films, write an English description of the file on Drive, or add a `.txt` file with the same name in `films/`:

```
Into the city
getting on, unlocking with the phone and riding off at dusk
still 12
```

Title, description, and the second to take the still picture from. Without a description the film is called "New film, v6".

## Discord

After a successful deployment `scripts/discord.ts` posts new films, versions, reports and photos. It needs the secret `DISCORD_WEBHOOK_URL`. The git tag `announced` marks what has been posted. If the tag is missing, the first run only creates it and posts nothing. To post something else: Actions › Post to Discord › Run workflow. With `message_id` it edits an earlier post instead of sending a new one. With an empty message it only checks the webhook and posts nothing.

Pictures and GIFs for the welcome channel are in `public/discord/` (`https://orbike.me/discord/...`). Discord shows them from the link, so do not delete or rename them.
