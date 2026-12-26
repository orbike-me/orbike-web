# Films made by fans

The page [orbike.me/make-a-film](https://orbike.me/make-a-film/) shows how to make a film with yourself on an Orbike and how to send it to us. All its texts, the prompt and the example scenes are in `src/content/make.ts`.

## When a film arrives

Links come from the channel #your-films on Discord and from the form **Share your Orbike film** (issues with the label `community film`). Finished films and requests to make one also arrive through the forms on the page, see [SUBMISSIONS.md](SUBMISSIONS.md).

1. **Watch the whole film.** It has to follow the rules on the page: adults only, consent of everyone who can be recognised, marked as made with AI, nothing hateful, sexual, violent or dangerous, no celebrities.
2. **Get the project owner's approval.** Nothing is published without it.
3. **Publish the link.** A film that came as a file goes to our own YouTube channel first:
   - page: add `{ title, by, url }` at the top of `fanFilms` in `src/content/make.ts`. `still` is optional: a 1280 × 720 JPEG in `public/media/`, used only if the author agreed to the film being shown;
   - YouTube: add the film to the playlist of fan films on [our channel](https://www.youtube.com/@rideorbike). A playlist can hold other people's public films, so there is nothing to upload;
   - Discord: answer in the thread or issue and thank the author by the name they gave.
4. **Close the issue** with a link to the page.

When an author asks for a film to be taken down, remove it from all three places the same day and confirm.

## The reference pack

`public/make-a-film/orbike-reference-pack.zip` holds five pictures of version 6 and a text file with the prompt. The prompt counts on the order: image 1 is the visitor's photo, images 2 to 6 are ours. When you change the prompt, run `node scripts/reference-pack.ts` and put the result into the pack as `1-read-me-and-prompt.txt`; a test compares the two. Remove metadata from new pictures, and use only versions accepted for publication.

`example-photo.webp` shows a person who does not exist, made with AI. Do not replace it with a photo of a real person without their consent.

Prices and plans of Higgsfield change. The page gives the date of the last check; update both together.
