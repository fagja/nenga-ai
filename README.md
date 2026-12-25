# Nenga AI | 年賀状をつくる

**去年の年賀状から、今年の一枚を。** 昨年の年賀状の裏面から差出人を読み取り、挨拶文と一緒に複数の絵柄へ反映できます。通常の文字認識は端末内で行い、希望する場合はAIによる差出人の整理やイラスト生成も利用できます。

[年賀状をつくる · Open Nenga AI](https://nenga-ai.vercel.app/)

![Nenga AI editor with three Japanese New Year postcard layouts](docs/editor.png)

## Why I built it

A commissioned postcard editor inspired this independent project for 2027, the Year of the Sheep. Retyping an address for each layout makes mistakes easy to miss. Nenga AI keeps the lettering separate from the artwork so one correction updates every design.

## Make a postcard

1. Choose **年賀状から差出人を読み取る** and open a JPG or PNG up to 20 MB. Select the lower portion or the full image and click **読み取る**. You can also type directly into the form.
2. Compare the suggested sender details with the original. The reader is designed for horizontal Japanese print. Handwriting, decorative fonts and complex backgrounds can cause errors. Expand **読み取った文字を確認** to copy text the reader could not classify.
3. Edit the heading, message and date under **あいさつ文**. Click **反映**. Choose the gold ram, vermilion paper cut or watercolor family, or add the sunrise design with **初日の出の柄を追加**.
4. Choose **印刷・PDF保存**. Review the enlarged proof and print or save a PDF. Use 100 × 148 mm portrait paper, 100% scale, no margins and no headers or footers.

## How it works

[Tesseract.js](https://github.com/naptha/tesseract.js) runs Japanese OCR in a browser worker. The recognition engine and language data load from the same site when needed. The original postcard stays on your device. Reloading clears the working session. Saved PDFs remain on your device.

### Optional AI tools

- **AIで差出人を整理** opens an editable copy of the recognized text. Remove any sensitive or unrelated lines before confirming. Only the reviewed text (up to 1,500 characters) is sent via a Vercel Function to OpenRouter for GPT-5 mini. A strict JSON schema constrains the three fields. The server drops values it cannot trace to the text after normalization. This does not correct every OCR error. Compare the suggestions with the original before applying.
- **AIで別案を作る** offers five styles. GPT Image 2 receives a fixed illustration prompt for a single high-quality landscape image via OpenRouter. Only the style ID leaves the browser. The prompt excludes sender details, greetings and the uploaded image. The editor places text over the resulting art separately.
- The app does not persist submissions. External provider policies apply to submitted text. On failure the original reader, existing cards and print flow remain available.

The editor renders names and addresses as HTML text. CSS controls the different layouts and limits printing to the selected postcard. The print preview flags missing names, unusual postal codes and small type.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run build
env -u OPENROUTER_API_KEY node server.mjs
```

Open http://127.0.0.1:3027/ in Chrome. Stop with Ctrl+C. The build copies OCR assets and license notices into public/ocr/. For static hosting, publish only public/ after the build. Keep the repository root and environment files outside the web root.

### Deploy on Vercel

The checked-in `vercel.json` builds static files in `public/` and deploys `api/ai.mjs` as a server-side function. Local OCR, four designs, editing and printing work without credentials.

To enable AI, set `OPENROUTER_API_KEY` as a Production secret and redeploy, or supply it in the local server environment. Use a dedicated key with a non-resetting spending cap of at most USD 5. The function checks that cap and remaining credit before each inference. The public endpoint can consume this shared allowance. In-process cooldowns are per instance only. Calls are billed to the key owner, so disable automatic top-ups if appropriate. Do not expose the key in browser code.

## Tests

Run `node tests/api.mjs` for isolated server tests with mock responses.

With Chrome installed and the local server running without a key:

```sh
npm install --no-save --package-lock=false playwright
npm test
```

The suite creates a fictional postcard in memory and checks OCR, corrections, design switching, single-page PDF output, a 390 px viewport and simulated API failures. Set STATIC_URL to test a static deployment instead. Set SCREENSHOT=1 to refresh docs/editor.png.
