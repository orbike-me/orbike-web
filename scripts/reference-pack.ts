// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Prints the text file that goes into the reference pack, so that it never differs from the page. Usage: node scripts/reference-pack.ts > prompt.txt
import { SCENES, buildPrompt } from "../src/content/make.ts";

console.log(`PUT YOURSELF ON AN ORBIKE
https://orbike.me/make-a-film/

1. In Higgsfield (https://higgsfield.ai) choose Video and the model Seedance 2.0 Fast. Upload your own photo first.
2. Add the five pictures from this pack, in the order of their numbers: 2, 3, 4, 5, 6.
3. Replace the text under SCENE with your own scene, paste everything below the line, set 7 seconds and 720p, and generate.

Then publish the film with #Orbike, say that it was made with AI, and send us the link: https://orbike.me/make-a-film/#share
You may use these pictures in your own Orbike films. Mention orbike.me in the description.

------------------------------------------------------------

${buildPrompt(SCENES[0].text)}`);
