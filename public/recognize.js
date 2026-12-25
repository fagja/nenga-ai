// Only extract candidates actually present near a Japanese address.
function senderFields(text){
  const lines=text.normalize('NFKC').split(/\r?\n/).map(line=>line.replace(/\s/g,'').replace(/[‐‑‒–—―−]/g,'-')).filter(Boolean)
  const zipPattern=/^(?:〒|T[エ工]?|テ|郵便番号[:：]?)?(\d{3})[-ー]?(\d{4})(?!\d)/
  const postal=lines.findIndex(s=>zipPattern.test(s))
  const code=lines[postal]?.match(zipPattern)
  const zip=code?code[1]+'-'+code[2]:''
  const area=/^(?:東京都|京都府|大阪府|北海道|[一-龠々ヶ]{2,3}県|[一-龠々ヶ]{1,6}[市区郡])/
  const clean=lines.map(s=>s.replace(zipPattern,'').replace(/^(住所|所在地)[:：]?/,''))
  const index=clean.findIndex(line=>area.test(line))
  const address=index>=0?clean[index]:''
  const anchor=index>=0?index:postal
  const name=clean.map(s=>s.replace(/^(差出人|氏名)[:：]?/,'')).filter((s,i)=>
    anchor>=0 && Math.abs(i-anchor)<=2 && i!==index && /^[一-龠々ぁ-んァ-ヶ]{2,8}$/.test(s)
    && !/年|元旦|新春|迎春|賀正|よろしく|お願い|令和|平成|住所|町目|番地|謹賀/.test(s))
  return {zip,address,sender:name.length===1?name[0]:''}
}

export async function recognize(image,crop,onProgress){
  const {default:Tesseract}=await import('./ocr/tesseract.esm.min.js')
  const root=new URL('./ocr/',import.meta.url).href
  const canvas=document.createElement('canvas')
  const {naturalWidth:w,naturalHeight:h}=image
  const y=crop==='bottom'?Math.floor(h*.55):0
  const scale=Math.min(3,1200/w,2600/(h-y))
  canvas.width=Math.round(w*scale)
  canvas.height=Math.round((h-y)*scale)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(image,0,y,w,h-y,0,0,canvas.width,canvas.height)
  const worker=await Tesseract.createWorker('jpn',1,{
    workerPath:root+'worker.min.js',workerBlobURL:false,corePath:root+'core.js',
    langPath:root.slice(0,-1),gzip:false,cacheMethod:'none',
    logger:event=>{if(event.status==='recognizing text')onProgress(Math.round(event.progress*100))}
  })
  try{
    await worker.setParameters({tessedit_pageseg_mode:'6'})
    const {data}=await worker.recognize(canvas)
    return {fields:senderFields(data.text),text:data.text.trim()}
  }finally{await worker.terminate()}
}
