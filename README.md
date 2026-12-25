# Nenga AI | 年賀状をつくる

**去年の年賀状から、今年の一枚を。** 昨年の年賀状の裏面から差出人を読み取り、挨拶文と一緒に複数の絵柄へ反映できます。画像と入力内容はお使いの端末内で処理します。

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

The public service serves static files. [Tesseract.js](https://github.com/naptha/tesseract.js) runs Japanese OCR in a browser worker. The recognition engine and language data load from the same site when needed. The service does not upload images or form data. Reloading clears the working session. Saved PDFs remain on your device.

The editor renders names and addresses as HTML text. CSS controls the different layouts and limits printing to the selected postcard. The print preview flags missing names, unusual postal codes and small type.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run build
env -u OPENAI_API_KEY node server.mjs
```

Open http://127.0.0.1:3027/ in Chrome. Stop with Ctrl+C. The build copies OCR assets and license notices into public/ocr/. For static hosting, publish only public/ after the build. Keep the repository root and environment files outside the web root.

### Deploy on Vercel

Import the repository as a static project. The checked-in `vercel.json` runs `npm ci` and `npm run build` and publishes only `public/`. The OCR worker, engine and language data are served from the same origin. Keep `OPENAI_API_KEY` out of the hosted project. No API key is needed for the public editor.

### Optional local OpenAI integration

For private use, supply OPENAI_API_KEY through the server environment and run `npm start`. The loopback server supports image input through the Responses API and text-free artwork through the Images API. VISION_MODEL defaults to gpt-5-mini and IMAGE_MODEL to gpt-image-1.5.

Reading sends a JPEG copy of the postcard to OpenAI after you choose **読み取る**. Artwork generation sends only a predefined sheep illustration prompt based on the selected style. Sender information is excluded from the illustration request. API calls can incur charges. Use only images you have permission to share.

## Browser tests

With Chrome installed and the local server running without a key:

```sh
npm install --no-save --package-lock=false playwright
npm test
```

The suite creates a fictional postcard in memory and checks OCR, corrections, design switching, single-page PDF output, a 390 px viewport and simulated API failures. Set STATIC_URL to test a static deployment instead. Set SCREENSHOT=1 to refresh docs/editor.png.
