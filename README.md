# Inkwell

Inkwell (repository `tavern-canvas`) is a SillyTavern and TauriTavern extension that illustrates
chat replies. After a reply arrives, a language model picks the paragraphs worth an image and writes
tags for each; Inkwell turns them into image prompts, generates the images with the provider you
configure, and shows each image under its paragraph. The images are stored in the browser next to
the message that produced them.

The Inkwell window has five pages: **Opening**, **Create**, **Library**, **Gallery**, and
**Settings**. On desktop it is a window you can move, resize and maximize; on a phone it fills the
screen, with the pages listed along the bottom.

A step-by-step guide is available in Chinese: [docs/usage-guide.zh-CN.md](docs/usage-guide.zh-CN.md).

## Requirements

| Requirement     | Version                                                                |
| --------------- | ---------------------------------------------------------------------- |
| SillyTavern     | 1.18.0 or newer (`minimum_client_version`), or TauriTavern             |
| JS Slash Runner | 4.11.1 or newer (`minimum_tavern_helper_version`, enforced at startup) |
| Advanced Preset | Optional; needed only to plan images while the reply is written        |

Inkwell uses JS Slash Runner to analyze paragraphs, edit messages and read world info. If it is
missing, disabled or too old, Inkwell shows a page with the required version and a link to
https://github.com/N0VI028/JS-Slash-Runner instead of starting.

## Installation

Install through the extension installer of SillyTavern or TauriTavern using this repository URL:

```text
https://github.com/ITOTI-Y/tavern-canvas
```

The host clones the repository root and reads `manifest.json`, which points at `dist/index.js` and
`dist/index.css`. The built runtime is committed, so no build step runs on the host.

## Opening Inkwell

There are three ways to open the Inkwell window: the button in the Inkwell block of the Extensions
panel, the `/inkwell` command in the chat input, and a floating button you can turn on with
**Settings > General > Show the floating button**. When the page has no Extensions panel, the
floating button is always shown.

## Illustrating a reply

With **Settings > Illustration > Illustrate every reply automatically** on, every new assistant
reply is analyzed and its images are generated without further input. With it off, each reply gets
an illustrate button; it opens a dialog listing the paragraphs the analysis chose, where the
prompts can be edited and the NovelAI cost is shown before anything is generated. Each prompt box
has icons that translate its Chinese text to tags and show a Chinese reading of its tags, and typing
in it suggests vocabulary tags with their Chinese names; Tab or a click inserts a suggestion. The
vocabulary takes about a minute to install the bundled tag package on first use, and suggestions
appear once it is ready.

The dialog also lists the paragraphs that have no image yet. Tick some and choose **Write prompts for
the chosen paragraphs** to have the model write prompts for those only; if it leaves one out, the
paragraph is added with empty prompts for you to fill in. A failed analysis is retried
automatically. If every attempt fails, the reply shows the reason with an **Analyze again** button.

The analysis uses either Inkwell's built-in preset, the default, or a SillyTavern chat completion
preset. The built-in preset sends only a short task description, the character card, persona, world
info and recent chat messages. A SillyTavern preset is sent in full, so its jailbreak, obfuscation
and output format also affect the analysis. Either one can use the current API, a proxy preset, or a
custom OpenAI-compatible API.

**Settings > Illustration** also sets how many chat messages and which world info the model sees: the
world info SillyTavern activates for the current chat (the default), chosen books only, or none. Two
text boxes hold standing requests such as art style, season, era or place: **Image instructions**
are sent whenever paragraphs are chosen, and **Outfit instructions** whenever outfits are checked.
When they conflict with the reply, the reply wins.

With automatic illustration on, the outfit update for a new reply is part of the same request as its
paragraph analysis, so each reply costs one analysis call. With it off, the outfit update is sent on
its own and uses the **Outfit update model**.

### Planning images while the reply is written

**Settings > Illustration > Plan images while the reply is written** removes the separate analysis
request. The story model returns the image plan and the outfit update together with the reply, so
each reply costs no analysis call, while the story request becomes longer.

This needs the Advanced Preset extension (https://github.com/mirrorange/advanced-preset) with one of
its built-in presets selected. While the setting is on, Inkwell replaces that preset with a copy
that also asks for the image plan. The copy keeps your settings and modules, is rebuilt when
Advanced Preset updates, and is removed when the setting is turned off. A copy of the preset that
you installed yourself is left untouched, and image planning does not run with it. Turn the setting
off before removing Inkwell, because the copy stays in Advanced Preset until Inkwell removes it.

A reply that comes back without an image plan gets no images and shows a notice; **Illustrate this
reply** still analyzes it separately.

### Generated images

Each chosen paragraph keeps every image generated for it. Below the paragraph you can page between
images, regenerate, and edit the prompt. NovelAI images also offer image to image, inpainting, 2x
upscaling and the Director tools.

NovelAI rejects requests that reach one account at the same time. Inkwell starts NovelAI requests at
least 1.5 seconds apart and retries a rejected request up to six times, with longer waits each time.
A rejected request generates nothing and costs no Anlas.

## The Library

**Library** holds everything you reuse between images:

| Tab                       | Content                                                                    |
| ------------------------- | -------------------------------------------------------------------------- |
| Characters                | Aliases, appearance tags, traits to avoid, default outfit, reference image |
| Outfits                   | Outfit tags by body part, optionally linked to a character                 |
| LoRA                      | LoRA file name, weight and trigger words, linked to a character            |
| Vibe transfer             | Images for NovelAI vibe transfer and Google reference images               |
| Workflow                  | ComfyUI workflows and the nodes Inkwell writes to                          |
| Prompt presets            | Fixed prompts, text replacement rules, and regular expression rules        |
| Quality and negative tags | Your own sets of quality tags and negative tags                            |
| Vocabulary                | Tag search, your own tags and translations, and vocabulary updates         |

A character's appearance has nine fields: character tag, age, body, skin, hair, eyes, makeup,
expression and other features. The character tag is only for characters from an existing anime, manga
or game and holds their Danbooru tag; a tag suggested by the model is saved only when the vocabulary
lists it as a character with at least 50 posts.

When a paragraph names a character from the Library, or one of its aliases, Inkwell uses the saved
appearance in place of the model's own description and adds the outfit the character is wearing. On
NovelAI V4 and later each character gets its own prompt, with **Traits to avoid** as that character's
negative prompt, which keeps several characters from blending.

### Outfit tracking

After every new reply, Inkwell records what each character wears: the outfit, any part taken off or
replaced, and temporary states such as wet clothes. Later replies keep that outfit until the story
changes it. A character who appears in a chat for the first time wears its default outfit, or its
first outfit when no default is set. For a character without any outfit, the model writes one from
the story or the character description.

Named characters and outfits the Library lacks are added automatically and are used in the current
chat only; **Use in all chats** makes them available everywhere. For a character you already have, the
model fills empty appearance fields but never changes one you edited. The illustrate dialog shows
each character's outfit and temporary state; a correction there also applies to later replies.

### Reference images

You can upload a character's reference image or generate one from the character's gender, appearance
and default outfit. Inkwell then offers to read the outfit, or for an uploaded image the whole
character, from the picture. This uses the **Outfit update model**, which must accept images, and
fills only empty fields.

The image is sent to NovelAI only when **Send this image when NovelAI draws this character** is on,
in the way you choose:

- **Vibe transfer** adds the image as a vibe reference. V5 models have no vibe transfer, so the
  image is skipped there.
- **Image to image** uses the image as the base image. When several characters ask for it, only the
  first is used.
- **Precise reference** sends the image as a NovelAI character reference. It works on V4.5 only,
  costs 5 extra Anlas per image and cannot be combined with vibe transfer, so vibes are dropped
  while it is in use. Several references blend into one person, so only the first is sent.

A LoRA linked to a character is added, with its trigger words, whenever SD WebUI or ComfyUI draws
that character.

## Image providers

Inkwell works with five image providers. SD WebUI and ComfyUI run on your own computer or server;
NovelAI, OpenAI Image and Google Image are online services that need an API key. Add them under
**Settings > Image providers**.

### SD WebUI and ComfyUI

Enter the server's address, such as `http://127.0.0.1:7860`, as the **Server address**. Neither
service checks who is calling and prompts are sent to that address, so use only a machine you
control. Browsers block these requests by default. Start SD WebUI with
`--api --cors-allow-origins=http://tauri.localhost` and ComfyUI with `--enable-cors-header`; in
standard SillyTavern, use the address of the SillyTavern page in place of `http://tauri.localhost`.

ComfyUI also needs a workflow from **Library > Workflow**. Inkwell writes the prompts, seed, image
size and image count into the nodes chosen there. Steps, CFG, sampler, scheduler and model files
keep the workflow's own values unless you set them in the provider. LoRAs are loaded at the
workflow's **LoRA position**, so the workflow needs no LoRA node of its own. **Character prompt
style** chooses between full sentences (such as `On the far left is a girl with red hair,
squatting.`) and comma-separated Danbooru tags.

ComfyUI reads emphasis as `(tag:1.2)`, while Inkwell's prompts and quality tags use NovelAI's
`{tag}`, `[tag]` and `1.5::tag::`. The repository's `custom_nodes/comfyui_nai_prompt` folder holds a
ComfyUI custom node that converts one into the other; the extension does not install it. Copy the
folder into `ComfyUI/custom_nodes/` on the server, restart ComfyUI and put the node between the
prompt text and its text encoder, as its README describes.

### Where API keys are kept

**Settings > General > Save keys in** chooses where API keys are kept. Backups never contain them.

| Option                       | Where the key is kept                                   | When it can be used                 |
| ---------------------------- | ------------------------------------------------------- | ----------------------------------- |
| This device (default)        | This browser, encrypted                                 | Always, in this browser             |
| SillyTavern secret store     | SillyTavern's `secrets.json`                            | With `allowKeysExposure: true`      |
| This device, with passphrase | This browser, encrypted with a key from your passphrase | After unlocking, once per page load |

SillyTavern does not let extensions read stored keys until `allowKeysExposure: true` is set in
`config.yaml`, and that setting lets any script on the page read every stored key. This is why keys
are kept on this device by default. Changing the option does not move existing keys; enter them
again afterwards.

### NovelAI

Inkwell supports NAI Diffusion V3, V4, V4.5 and V5: text to image with separate character prompts,
image to image, inpainting, vibe transfer, character references, the Director tools and 2x
upscaling. Settings the chosen model does not support are listed and ignored; V5, for example, has no
vibe transfer or character references. The defaults under **Settings > Image providers** apply to
every image.

NovelAI charges 2 Anlas the first time a vibe image is used with a model. The result is kept in the
browser, so later images do not pay again.

The account area shows the subscription tier and Anlas balance. The cost shown before generating is
an estimate based on NovelAI's web client; NovelAI decides the actual charge.

### Quality tags and negative tags

Quality tags are added to the end of the prompt. Negative tags, which NovelAI calls Undesired Content
(UC), are added to the start of the negative prompt. Each image provider has one set of each, chosen
under the prompt boxes of the illustrate dialog or under **Settings > Image providers**. A change in
either place applies to every later image.

NovelAI starts with its model's Standard quality tags and Heavy negative tags; other providers start
with both off. Save your own sets under **Library > Quality and negative tags**. Some NovelAI models
have fixed negative tags, and Inkwell adds none there.

## TauriTavern

TauriTavern is supported directly. When chat DOM virtualization is on in TauriTavern's performance
settings, images are restored whenever a message scrolls back into view. NovelAI works without a
proxy.

## Your data stays local

Images, settings, the Library, vocabularies and keys saved on this device are kept in the browser.
Clearing the browser's site data deletes them, so export a backup from time to time.

Inkwell collects no usage data. It connects only to the image providers, analysis API and DeepL you
set up, and to the vocabulary sources you set or choose to download; see
[docs/vocabulary-packages.md](docs/vocabulary-packages.md). The **Diagnostic report** under
**Settings > General** is created on your device and contains no prompts, messages, keys or image
names.

## Backups

**Settings > General > Export backup** saves settings, the Library and the Gallery as one ZIP file. Keys
and the activity log are not included.

**Import backup** adds the backup to your current data. When an item exists in both, the backup's
version is used; nothing else is deleted. Files are checked first, so a damaged file or a cancelled
import leaves your data unchanged.

## Building from source

Requires Node 24 or newer and pnpm 11.20.0, which Corepack will provision.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm build
```

`pnpm build` writes the extension runtime into the repository root `dist/`. For UI work, the dev
servers in [Development](docs/development.md) serve the real component tree with hot module
replacement instead.

Other useful commands:

```bash
pnpm check             # lint, format, typecheck, unit tests, build, and the source policy gates
pnpm test              # unit and integration tests
pnpm test:e2e          # Playwright end to end tests
pnpm package:extension # writes output/release/tavern-canvas.zip and its SHA-256 sidecar
pnpm verify:release    # the full release gate
```

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Third party components

Bundled dependencies, fonts, and vocabulary data sources are listed with their
licenses in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

No license is granted for Inkwell source code in this release. Public access to the repository does
not grant permission to copy, modify, or redistribute the code.
