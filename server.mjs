import http from 'node:http'
import {readFile,readdir} from 'node:fs/promises'
const port = Number(process.env.PORT || 3027)
const host = '127.0.0.1'
import ai from './api/ai.mjs'
const files = {'/':'index.html', ...Object.fromEntries(
  ['app.js','recognize.js','style.css','gold.png','cut.svg','family.svg','extra.svg'].map(f=>['/'+f,f]))}
for(const file of await readdir(new URL('./public/ocr/',import.meta.url)))files['/ocr/'+file]='ocr/'+file
const mime = {traineddata:'application/octet-stream',txt:'text/plain',html:'text/html',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml'}
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
  const send=(code,value)=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(value))
  try{
    if(req.headers.host!==host+':'+port) return send(403,{})
    const path=req.url
    if(path==='/api/ai')return await ai(req,res)
    if(req.method==='GET'){
      if(!Object.hasOwn(files,path))return send(404,{})
      const file=files[path]
      res.setHeader('Content-Type',mime[file.split('.').pop()]+'; charset=utf-8')
      const asset=await readFile(new URL('./public/'+file,import.meta.url))
      return res.end(asset)
    }
    send(405,{})
  }catch{send(502,{})}
}).listen(port,host,()=>console.log('Nenga AI http://'+host+':'+port))
