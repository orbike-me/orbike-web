// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only AND CC-BY-SA-4.0
const HIGGSFIELD = "https://higgsfield.ai";
const FORM = "https://github.com/orbike-me/orbike-web/issues/new?template=community-film.yml";
const DISCORD = "https://discord.gg/kVjJN4uqZz";
const YOUTUBE = "https://www.youtube.com/@rideorbike";
const HIGGSFIELD_PROJECT = "https://higgsfield.ai/@prcznsk/projects/orbike";

/** Films sent in by fans, newest first. Add one only after it is approved, see docs/COMMUNITY-FILMS.md. */
export interface FanFilm { title: string; by: string; url: string; still?: string }
export const fanFilms: FanFilm[] = [];

/** The part of the prompt that stays the same. It counts on this order: image 1 is the visitor's photo, images 2 to 6 are the files of the reference pack. */
export const PROMPT = `Photorealistic cinematic film scene, natural human motion, a real everyday world.

SCENE:
{scene}

RIDER: the adult person from image 1, riding alone. Keep the exact face, hair, age and build from image 1 in every frame. The clothes are the ones from image 1, unless the scene says otherwise. Exactly two arms and two hands, both on the handlebar while riding.

RIDING POSITION, as in image 6 (take only the posture from it, never the clothes): sitting upright and relaxed like on a comfortable city bicycle, back slightly forward, arms nearly straight to the handlebar, thighs roughly level, knees clearly below the chest, feet low on the pedals.

VEHICLE: the Orbike. Image 2 shows it from the front, image 3 from behind while leaning, image 4 from above, image 5 its cockpit. Take only the vehicle from these images, never the grey studio or its white reflections. Keep the exact design: two large closed glossy black balls, one in front and one behind, each a single smooth ball covered all over, also across the top, with small round LED dots. Nothing is attached to the balls: no fender, no lamp, no bracket. Above them, a hand's width away, floats one slim black upper body: a thin wing-shaped nose with one small white headlight under its tip, a boat-shaped middle with one thin ice-blue light line, a low seat and a slim tail with a red light strip. Straight handlebar with orange grip ends and a dark tablet with a phone in the middle, small pedals low between the balls, a thin lower frame close to the ground. All lights are on in every frame.

HOW IT MOVES: the ball shells do not spin. The LED dots show a glowing wheel image that rolls forward at the speed of the vehicle. In a curve the rider, seat, body, nose, tail and handlebar lean together to the inside like on a bicycle, while both balls and the lower frame stay upright.

PHYSICAL CONTINUITY, most important: this is a real, heavy vehicle that obeys physics. The nose with the white headlight is always the front, the tail with the red light is always the rear. Front and rear never swap, and the vehicle never mirrors, morphs or turns around. The rider always faces the headlight and never rotates on the seat. The handlebar turns at most 15 degrees to either side. The Orbike only rides forward, headlight first.

SOUND: natural ambience and a quiet electric hum. No music, no speech, no captions, no added lettering.`;

/** Scenes to start from. The first one is what we tested ourselves. */
export const SCENES = [
  { name: "Coast at sunrise", text: `A quiet coast road at sunrise, sea on one side, warm low light.
0-2s: front view. I ride towards the camera and smile slightly.
2-5s: side view, the camera moves along with me. The headlight is on the RIGHT side of the frame and I ride from left to right.
5-7s: the camera lets me pass. I ride away through a gentle curve and lean into it.` },
  { name: "City in the rain", text: `A narrow city street at night after rain, neon signs without any text, wet tarmac with reflections.
0-2s: low view of the front ball, its LED dots mirrored in a puddle.
2-5s: side view, the camera moves along with me. The headlight is on the LEFT side of the frame and I ride from right to left.
5-7s: close view of my face, focused, city lights passing behind me.` },
  { name: "Forest path", text: `A wide, smooth path in an autumn forest, soft morning fog, golden leaves.
0-3s: front view. I ride slowly towards the camera and lean gently to one side, then to the other.
3-7s: the camera follows me from behind. Leaves swirl behind the red tail light.` },
];
export const buildPrompt = (scene: string) => PROMPT.replace("{scene}", () => scene.trim() || "[Write your own scene here]");

export const make = {
  meta: { title: "Put yourself on an Orbike: make your own film", description: "Add your photo, add our pictures and write your own scene. Three steps in Higgsfield, or send us your photo and scene and we make the film for you." },
  title: "Put yourself on an Orbike",
  text: "Make a short film with your own photo, our pictures and your own story. It takes three steps in Higgsfield, an AI video tool. Send us the film or its link and, once approved, it appears here with your name.",
  start: "Start with step 1",
  send: "Send us your film",
  video: { file: "make-a-film", alt: "Animation of the three steps: add your photo, add our pictures, write your scene. Then publish the film with #Orbike.", pause: "Pause the animation", play: "Play the animation" },
  /** No account at Higgsfield: we make the film. Shown at the top and, with the form, at the bottom. */
  offer: {
    title: "No Higgsfield account? We make the film for you",
    text: "Send us your photo, your scene and a link to your social media profile. You pay nothing. We choose which films we make, and we write to you either way.",
    button: "Send your photo and scene",
    points: ["One to three photos of you", "A scene in your own words", "Your real profile, so we know that it is you"],
  },
  request: {
    title: "We make your film",
    text: "Tell us where you ride and what happens. We make the film in Higgsfield and send it to you before anyone else sees it.",
    real: "Real people only",
    proof: "We do not make films with invented characters or with photos of someone else. After sending you get a short code. Put it into the description of your profile, and leave it there until we write to you. That shows us that the profile is yours.",
    photos: "Your photos", photosHint: "One to three: only you, sharp, well lit, face to the camera, no sunglasses. The first one matters most. JPEG or PNG.",
    scene: "Your scene", sceneHint: "Where are you, what happens, what does the camera do? 40 to 2,000 characters.",
    profile: "Link to your profile", profileHint: "Public profile on Instagram, Facebook, TikTok, YouTube, X, Threads, LinkedIn or Bluesky, with photos that show you.",
    agree: "I am 18 or older, the photos show only me and the profile is mine. You may make the film with them and, once I have approved it, show it here, on Discord, YouTube and Higgsfield with the name I gave.",
    send: "Send the request",
    thanks: "We have your request",
    next: "One more step: put this code into the description of your profile and leave it there until we write to you. Without it we cannot start.",
  },
  upload: {
    title: "Send the film here",
    file: "Your film", fileHint: "MP4, MOV or WebM, up to 200 MB.",
    name: "Title of the film",
    agree: "I am 18 or older and I made this film. Everyone who can be recognised in it is an adult and agreed. You may show it here, on Discord, and on your YouTube and Higgsfield pages with the name I gave.",
    send: "Send the film",
    thanks: "We have your film",
    next: "We watch it and write to you before we show it.",
  },
  form: {
    name: "Name to show with the film", nameHint: "Your name or a nickname.",
    email: "Your email", emailHint: "Only for our answer. We do not publish it.",
    captcha: "The security check did not load. Turn off your ad blocker for this page and try again.",
    preparing: "Preparing the files", sending: "Sending",
    copy: "Copy the code", copied: "Copied",
    withdraw: "Changed your mind? This private link deletes everything you sent. Keep it, we cannot show it again.",
    number: "Number of your submission",
    wrong: {
      name: "Please write a name of up to 80 characters.",
      email: "Please check the email address.",
      profile: "Please give the full link to your profile on one of the networks listed, not only its start page.",
      title: "Please give the film a title of up to 80 characters.",
      scene: "Please describe the scene in 40 to 2,000 characters.",
      agreed: "Please confirm the last point.",
      files: "Please check the file: photos as JPEG or PNG, films as MP4, MOV or WebM up to 200 MB.",
      small: "This photo is too small. The shorter side needs at least 600 pixels.",
      photo: "Your browser cannot open this photo. Save it as JPEG or PNG and choose it again.",
      captcha: "The security check did not pass. Please try again.",
      often: "You can send three submissions a day. Please come back tomorrow.",
      full: "We have received a lot today and cannot take more. Please come back tomorrow.",
      closed: "The form is closed at the moment. Please send us your film or question on Discord.",
      upload: "The connection broke off. Please send it again.",
    } as Record<string, string>,
  },
  remove: {
    title: "Delete what you sent",
    text: "This deletes your files and your details from our storage at once. It cannot be undone.",
    button: "Delete everything", busy: "Deleting", done: "Deleted. We no longer have your files or your details.", gone: "There is nothing under this link. It may be deleted already.",
  },
  privacy: {
    title: "What happens with your photos and details",
    items: [
      ["Why we need them", "To check who you are, make or review the film and write to you. Nothing else, and no advertising."],
      ["Who sees them", "Only the people who run Orbike. The files are in private storage at Cloudflare in the European Union. To make a film we upload your photos and your scene to Higgsfield, where its own [privacy policy](https://higgsfield.ai/privacy-policy) applies."],
      ["How long we keep them", "90 days, then our storage deletes them automatically. A film that is already published stays until you ask us to take it down."],
      ["How to delete them sooner", `After sending you get a private link that deletes everything at once. If you lost it, or want a copy or a correction, write to us on [Discord](${DISCORD}).`],
      ["Who is responsible", "Orbike, run by [Visaroy](https://visaroy.com). You send your details because you agree to this, and you can take that back at any time. You can also complain to the data protection authority of your country."],
      ["Security check", "The form uses Cloudflare Turnstile against spam. It loads when you start to fill in the form."],
    ],
  },
  steps: {
    photo: { title: "Add your photo", text: `Open [Higgsfield](${HIGGSFIELD}), choose Video and the model Seedance 2.0 Fast. Upload one sharp, well-lit photo of yourself, with your face to the camera and no sunglasses. It has to be the first picture.`, alt: "Example photo: a woman in an orange jacket in front of a plain wall", note: "Our example. This person does not exist; the picture was made with AI." },
    pictures: { title: "Add our pictures", text: "Download the pack, unpack it and add all five pictures after your photo, in the order of their numbers. The text in step 3 counts on that order.", button: "Download the pictures (zip, 1.4 MB)" },
    scene: { title: "Write your own scene", text: "Say where you are, what happens and what the camera does. We add the description of the Orbike around it. Copy the whole text into Higgsfield, set 7 seconds and 720p, and generate.", label: "Your scene", hint: "Start from an example:", copy: "Copy the whole prompt", copied: "Copied", failed: "Copying did not work. Select the text below and copy it.", full: "Show the whole prompt" },
  },
  test: { title: "Our own test", text: "The example photo, the five pictures and the text for the coast at sunrise. This is the first try, unedited. It is not perfect: the front ball has a white lamp that should not be there.", film: { file: "make-a-film-test", title: "Coast at sunrise", text: "7 seconds, Seedance 2.0 Fast, 17.5 credits" }, play: "Play" },
  pack: [{ file: "2-front", name: "Front" }, { file: "3-rear", name: "Rear, leaning" }, { file: "4-top", name: "From above" }, { file: "5-cockpit", name: "Cockpit" }, { file: "6-riding-position", name: "Riding position" }],
  cost: {
    title: "What it costs",
    text: "Higgsfield is a separate, paid service. We are not connected with it, and our links to it are not referral links. These are its prices on 23 December 2026; check the [current ones](https://higgsfield.ai/pricing).",
    rows: [
      ["Free plan", "No monthly credits. Seedance 2.0 needs credits, so the free plan alone is not enough for this film."],
      ["Starter, $19 a month", "270 credits and Seedance 2.0 Fast, which is what this recipe uses."],
      ["One film, 7 seconds", "17.5 credits at 720p, or 7 credits at 480p. Try 480p first: AI films rarely work the first time."],
    ],
  },
  tutorials: {
    title: "New to this? Start here",
    items: [
      { kind: "Course", original: "AI Creation: First Steps", url: "https://higgsfield.ai/academy/courses/ai-creation", text: "Higgsfield's own beginner course. Free to watch; the exercises use credits." },
      { kind: "Guide", original: "Generating with Seedance 2.0", url: "https://higgsfield.ai/blog/generating-with-seedance-2-0", text: "By Higgsfield. The order of a good prompt, and how to spend fewer credits on tries." },
      { kind: "Guide", original: "Seedance prompting guide", url: "https://higgsfield.ai/blog/seedance-prompting-guide", text: "By Higgsfield. A library of example prompts." },
      { kind: "Video", original: "How to Use Seedance 2.0 in Higgsfield", url: "https://www.youtube.com/watch?v=ZH9x7gLC2Lw", text: "18 minutes on YouTube, by Toolysto. An independent channel; its description has a referral link." },
      { kind: "Videos", original: "Higgsfield on YouTube", url: "https://www.youtube.com/@HiggsfieldAI", text: "The official channel." },
      { kind: "Videos", original: "Orbike on YouTube", url: YOUTUBE, text: "Our own films. \"Into the City\" was made the same way: a photo, these pictures and a written scene." },
      { kind: "Films and pictures", original: "Orbike on Higgsfield", url: HIGGSFIELD_PROJECT, text: "Our public project: our films, the pictures from the pack and the example from this page." },
    ],
  },
  fixes: {
    title: "When something looks wrong",
    items: [
      ["The vehicle turns around or swaps ends", "Say in every shot on which side of the frame the headlight is, and which way you ride."],
      ["The face is not yours", "Use a sharper photo without a hat or sunglasses, and keep the camera close in one shot."],
      ["The balls lean or grow fenders", "Check that all five pictures are there and in order. Then generate again; the same text gives a different result each time."],
      ["Lettering is garbled", "AI cannot spell small text yet. Leave signs and logos out of the scene."],
    ],
  },
  share: {
    title: "Show us your film",
    text: "Publish it on your own YouTube or any public page with #Orbike, and say that it was made with AI. Then send us the link, or send the file with the form.",
    form: { url: FORM, title: "GitHub form", text: "Four short questions, needs a free GitHub account" },
    discord: { url: DISCORD, title: "Discord", text: "Join our server, paste the link in #your-films and say which name to show" },
    channel: { url: "https://discord.com/channels/1574349623152222309/1585247930217136210", title: "#your-films", text: "Straight to the channel, if you are on our server already" },
    after: "We watch every film before we show it. Approved ones go to this page, to Discord and to our YouTube channel.",
  },
  rules: {
    title: "A few rules",
    items: [
      "You are 18 or older. Nobody under 18 can be recognised in the film or in the photos you used.",
      "The photo shows you, or everyone who can be recognised agreed to the film being made and published. No celebrities.",
      "The film says that it was made with AI. On YouTube, answer Yes when it asks about AI or altered content.",
      "By sending a link or a film you let us show it with the name you give, here, on Discord and on YouTube.",
      "When we make the film for you, the photos show only you, a real person with a real profile. No invented characters.",
      "The film stays yours. Write to us on Discord and we take it down.",
      "Nothing hateful, sexual, violent or dangerous. Orbike has not been built yet, so do not present it as a product for sale.",
      "You may use our pictures in your own Orbike films. Mention orbike.me in the description.",
      "There are no prizes and no payment. This is not a contest.",
    ],
  },
  films: { title: "Your films", empty: "No films yet. The first one can be yours.", by: "by" },
  invite: { title: "Put yourself on an Orbike", text: "Your photo, our pictures, your story: make your own film in three steps. No Higgsfield account? We make it for you.", button: "Make your film" },
};
export type Make = typeof make;
