import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
const dir='public/ocr/'
await mkdir(dir,{recursive:true})
for(const file of ['tesseract.esm.min.js','worker.min.js','worker.min.js.LICENSE.txt','tesseract.min.js.LICENSE.txt'])
  await copyFile('node_modules/tesseract.js/dist/'+file,dir+file)
await copyFile('node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',dir+'core.js')
await copyFile('node_modules/tesseract.js/LICENSE.md',dir+'Tesseract-LICENSE.txt')
await copyFile('node_modules/tesseract.js-core/LICENSE',dir+'core-LICENSE.txt')
await writeFile(dir+'jpn.traineddata',gunzipSync(await readFile('node_modules/@tesseract.js-data/jpn/4.0.0_best_int/jpn.traineddata.gz')))
