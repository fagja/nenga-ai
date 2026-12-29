# Nenga AI｜年賀状をつくる

**去年の年賀状から、今年の一枚を。** 差出人とあいさつ文を一度入力すれば、同じ内容で複数の絵柄を見比べられます。

[年賀状をつくる · Open Nenga AI](https://nenga-ai.vercel.app/)

Nenga AI is a Japanese New Year postcard editor. Reuse the sender details from last year’s card, choose an illustration for the Year of the Sheep, and print or save a PDF. No sign-in is required.

![Nenga AI showing three postcard designs side by side](docs/editor.png)

## From a client project to Nenga AI

I built the original postcard editor for a client. I gathered requirements directly from the client, revised the application based on their feedback, and delivered it. Nenga AI is a separate project that grew out of that work. It combines on-device text recognition with optional AI assistance so people can reuse last year's sender details and explore new designs.

依頼者に要望を伺い、フィードバックをもとに修正して納品したアプリが出発点です。その後、前年の年賀状から差出人情報を読み取ったり、AIで絵柄を追加したりできる公開版へと発展させました。

## Create a postcard

1. **Add your details.** Enter your name, postal code and address, or choose **年賀状から差出人を読み取る** to read them from a JPG or PNG up to 20 MB. Check the suggested text against the original.
2. **Write your greeting.** Edit the message and date under **あいさつ文**, then click **反映** to update all designs.
3. **Choose a design.** Compare the three layouts side by side. Add a fourth with **初日の出の柄を追加**, or generate a new illustration with **AIで別案を作る**.
4. **Print or save.** Select **印刷・PDF保存** to review the selected card. Use 100 × 148 mm postcard paper, portrait orientation, 100% scale, no margins and no headers or footers.

## Privacy and optional AI features

Your original image stays on your device. [Tesseract.js](https://github.com/naptha/tesseract.js) reads horizontal Japanese text in the browser. You can edit and print even when the AI features are unavailable.

- **AIで差出人を整理** uses GPT-5 mini to separate the name, postal code and address. You can edit the recognized text before sending it through OpenRouter.
- **AIで別案を作る** uses GPT Image 2 to create artwork in one of five styles. The request uses your style selection and excludes your photo, address and greeting.

Save your PDF before closing or reloading the page. The editor does not keep a history.

## Run locally

With Node.js 22 or later, run the following commands and open [the local editor](http://127.0.0.1:3027/).

```sh
npm ci
npm run build
npm start
```

No key is required for local OCR, the four built-in designs or printing. To enable AI, set `OPENROUTER_API_KEY` in the server environment. Use a dedicated key with a non-resetting spending limit of USD 5 or less. Requests use the key owner's credits.

For Vercel, import the repository, add the key as a Production secret if needed, and deploy. [vercel.json](vercel.json) configures the static editor and [API function](api/ai.mjs).
