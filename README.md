# Nenga AI | 年賀状をつくる

**去年の年賀状から、今年の一枚を。** 差出人や挨拶文を一度直すと、同じ内容で3種類の年賀状を比較できます。

[ログイン不要のデモを開く · Try the demo](https://nenga-ai-hitsuji-2027.balanceditem16.chatgpt.site/)

![Three Japanese New Year postcard designs with fictional sender details](docs/demo.png)

## Why I built it

A commissioned postcard editor inspired this independent 2027 Year of the Sheep project. Re-entering a long address for each layout makes mistakes easy to miss. Nenga AI separates editable HTML text from artwork and applies one confirmed set of fields to every design. The print preview flags leftover sample details, short postal codes and unusually small text.

## Try it in a minute

1. Choose **架空のサンプルで試す** to compare a fictional 2026 postcard with its preset sender details. Change the name, or use **差出人を空にして手入力** to start with blank fields.
2. Open **あいさつ文**, edit the message or year and press **反映**. Compare the gold ram, vermilion paper cut and watercolor family. **別案を試す（デモ）** adds a fourth preset.
3. Select one design and choose **印刷・PDF保存**. Review the enlarged proof and continue to print or save a PDF. Use 100 × 148 mm portrait paper, 100% scale, no margins and no browser headers or footers.

## What runs where

| Feature | Public demo | Optional local server with a key |
| --- | --- | --- |
| Reading a JPG or PNG | Local preview and fixed fictional fields | Sends a JPEG copy to the OpenAI Responses API after confirmation |
| Adding artwork | One preset sunrise design | Requests a single illustration using an allowlisted style, composition and zodiac animal |
| Editing and printing | In the browser | In the browser |

The public demo serves only the files in `public/`. No sign-in or API key is required. It does not upload your image or form data. Reloading clears the working session. Saved PDFs remain on your device.

The optional AI integration is implemented but **unverified with live model output**. The browser tests simulate API failures. No accuracy or speed claims are made.

## Run locally

Use Node.js 22 or newer. No runtime packages are required.

```sh
env -u OPENAI_API_KEY node server.mjs
```

Open http://127.0.0.1:3027/ in Chrome. Stop with Ctrl+C. For a static deployment, serve only `public/` at the site root or a subpath. Keep the repository root and environment files outside the web root.

For private local experiments, supply OPENAI_API_KEY through your server environment and run `node server.mjs`. VISION_MODEL defaults to gpt-5-mini and IMAGE_MODEL to gpt-image-1.5. Requests can incur charges. Only use images you have permission to share. The server stores no uploads and does not include sender data in generation prompts. The provider's data policies apply to live calls. The local server is intended for loopback use only.

## Browser tests

With the local demo running, install Chrome and run:

```sh
npm install --no-save --package-lock=false playwright
node tests/browser.cjs
```

The suite checks editing, design switching, an extra design, print selection, PDF output, a 390 px viewport and simulated API failures. For static-only checks, set STATIC_URL to the locally served demo URL. Static checks refresh docs/demo.png with fictional data and skip the API mocks. Physical printing has not been tested.
