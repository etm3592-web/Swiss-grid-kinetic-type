# Swiss-grid-kinetic-type

Thai explainer videos (16:9, 1920×1080, ≤ 5 min) in a Swiss grid & kinetic typography style, one video per source lesson file (54 files in 6 modules). Built with [Remotion](https://www.remotion.dev/).

## How a video is made

1. **Script** — `data/episodes/<id>.json` holds the episode: title, module, and a list of scenes. Each scene has a `type` (layout template), a `narration` (what the voice says) and on-screen items. Each item's `at` is a phrase from the narration; the item appears when the voice reaches that phrase.
2. **Voice** — `npm run tts -- <id>` sends each scene's narration to ElevenLabs (model `eleven_v3`, voice "Zie – Friendly Thai Tech Narrator") and saves `public/audio/<id>/sNN.mp3` plus character timestamps. Unchanged scenes are cached, so editing one line only re-generates that scene.
3. **Render** — `npm run render -- <id>` renders `out/<id>.mp4`. Scene lengths come from the real audio length.

Preview and tweak live with `npm run studio`.

When `fetch` needs to go through a proxy, run the TTS step with `NODE_USE_ENV_PROXY=1`.

## Visual system

| | |
| --- | --- |
| Grid | 12 columns, 96 px margins, 24 px gutters, flush-left / ragged-right |
| Type | IBM Plex Sans Thai (700/600/400), IBM Plex Mono for numbers and labels; minimum 28 px |
| Colour | Paper `#F2F0EB`, ink `#111`, Swiss red `#E30613`, plus one colour per module |
| Motion | Masked slide-up reveals (expo-out, ~0.5 s), rules that draw left→right, Thai word-by-word headlines via `Intl.Segmenter`; no bounce, no rotation, no shadows |
| Audio | Thai narration (ElevenLabs) + instrumental bed about 20 dB under the voice |

## Scene templates

`hook`, `title`, `list` (+ `callout`), `statement`, `columns` (+ `note`), `cards` (grid or numbered), `ladder` (levels as stepped bars), `compare` (old → new), `checklist`, `summary`, `outro`. See `src/scenes/index.tsx`.

## Episodes

| ID | Title | Status |
| --- | --- | --- |
| 1_1 | ความหมายและความสำคัญของทักษะดิจิทัล | rendered (pilot) |
| 3_2 | การจัดการรหัสผ่านและ MFA | script draft (needs `passphrase` and `passkey` templates) |
