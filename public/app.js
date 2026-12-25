const $=id=>document.getElementById(id)
const paths={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.1',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 edit:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
 upload:'M12 16V3m-5 5 5-5 5 5M3 14v6h18v-6',
 spark:'M10 4Q11 13 19 14Q11 15 10 23Q9 15 1 14Q9 13 10 4ZM19 1v7m-3.5-3.5h7',
 paper:'M5 2h14v20H5zM13 6h3v4h-3zM8 14h8m-8 4h5'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',
  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[el.dataset.icon]}"/></svg>`))
const senderKeys=['sender','zip','address']
const fields=[...senderKeys,'titleInput','message','date']
const designs=[
  {style:'gold',src:'gold.png',name:'金の羊と梅'},
  {style:'cut',src:'cut.svg',name:'朱色の切り絵'},
  {style:'family',src:'family.svg',name:'親子羊の水彩'}
]
let selected=0, values={}, dirty=false, enabled=false, source='', revision=0
const status=text=>$('status').textContent=text
function fill(data){
  for(const key of senderKeys) $(key).value=data[key]
}
function select(index){
  selected=index
  Array.from($('cards').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
function draw(){
  $('cards').replaceChildren()
  designs.forEach(({style,src,name},i)=>{
    const option=document.createElement('button')
    option.className='option'
    option.onclick=()=>select(i)
    const card=document.createElement('span')
    card.className='card '+style
    const img=new Image()
    img.alt=''
    img.src=src
    card.append(img)
    const sizes={titleInput:style==='family'?10:12,message:3.7,date:3.35,sender:5,address:3.1}
    for(const [key,size] of Object.entries(sizes)){
      const node=document.createElement('span')
      node.className=key
      node.textContent=key==='address'?[values.zip?'〒'+values.zip.replace(/^〒/,''):'',values.address].filter(Boolean).join('　'):values[key]
      const vertical=key==='titleInput'&&style==='cut'
      const limit=vertical?68:89
      const length=Math.max(1,...node.textContent.split('\n').map(s=>Array.from(s).length))
      node.style.fontSize=Math.min(size,limit/(length*(key==='titleInput'?1.22:key==='date'?1.14:1)))+'cqw'
      card.append(node)
    }
    option.append(card,name)
    $('cards').append(option)
  })
  select(selected)
}
function commit(){
  values=Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]))
  dirty=false
  $('apply').textContent='反映'
  draw()
}
function changed(){
  dirty=true
  $('apply').textContent='変更を反映'
  status('「反映」で全案を更新します')
}
function tab(info){
  $('info').hidden=!info
  $('words').hidden=info
  $('tab1').setAttribute('aria-pressed',info)
  $('tab2').setAttribute('aria-pressed',!info)
}
$('tab1').onclick=()=>tab(true)
$('tab2').onclick=()=>tab(false)
$('help').onclick=()=>$('guide').showModal()
$('guide').querySelector('button').onclick=()=>$('guide').close()
document.querySelector('form').oninput=e=>{if(fields.includes(e.target.id))changed()}
document.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(['address','message'].some(k=>$(k).value.trim().split('\n').length>2)){
    alert('住所とあいさつ文は各2行以内で入力してください。')
    return
  }
  commit()
  closeOriginal()
  status('全案に反映しました')
}
$('print').onclick=async()=>{
  if(dirty){alert('編集内容を「反映」してから印刷してください。');return}
  try{await $('cards').children[selected].querySelector('img').decode()}
  catch{status('画像を読み込めませんでした');return}
  const warnings=[]
  if(values.zip && !/^〒?[0-9]{3}-?[0-9]{4}$/.test(values.zip.normalize('NFKC')))warnings.push('郵便番号が7桁か確認してください。')
  if(!values.sender)warnings.push('差出人の氏名が空欄です。')
  const copy=$('cards').children[selected].querySelector('.card').cloneNode(true)
  if([...copy.querySelectorAll('span')].some(n=>parseFloat(n.style.fontSize)<2.45))warnings.push('文字が小さくなっています。住所やあいさつ文の改行をお試しください。')
  $('sheet').replaceChildren(copy)
  $('caution').textContent=warnings.join(' ')
  $('proof').showModal()
  $('proof').scrollTop=0
}
$('proof').onclose=()=>$('sheet').replaceChildren()
$('back').onclick=()=>$('proof').close()
$('proceed').onclick=()=>{
  $('proof').close()
  $('sheet').replaceChildren()
  window.print()
}
async function post(data){
  const response=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!response.ok){
    const problem=await response.json().catch(()=>({}))
    const messages={busy:'処理中です。少し待ってからお試しください。',quota:'AIの利用枠に達しました。',access:'現在AI機能は利用できません。',budget:'AIの利用上限を確認できません。',size:'送信する文字数を減らしてください。'}
    throw Object.assign(Error(),{notice:messages[problem.error]})
  }
  if(data.style){
    if(!response.headers.get('content-type')?.startsWith('image/'))throw Error()
    return URL.createObjectURL(await response.blob())
  }
  return response.json()
}
function closeOriginal(){
  revision++
  $('original').close()
  $('rawText').textContent=''
  $('payload').value=''
  $('assist').hidden=true
  $('assist').disabled=false
  $('preview').removeAttribute('src')
  if(source.startsWith('blob:'))URL.revokeObjectURL(source)
  source=''
}
$('close').onclick=closeOriginal
function showOriginal(src){
  closeOriginal()
  source=src
  $('preview').src=src
  $('read').disabled=false
  $('crop').value='bottom'
  $('transcript').open=false
  $('transcript').hidden=true
  $('original').show()
  if(matchMedia('(max-width:1050px)').matches)$('original').scrollIntoView()
}
$('manual').onclick=()=>{
  if(senderKeys.some(k=>$(k).value) &&
    !confirm('入力した氏名・郵便番号・住所を消して手入力を始めますか？'))return
  closeOriginal()
  fill({sender:'',zip:'',address:''})
  changed()
  $('sender').focus()
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''}
$('drop').ondragover=e=>e.preventDefault()
$('drop').ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])}
async function loadFile(file){
  if(!file)return
  if(!['image/png','image/jpeg'].includes(file.type)||file.size>20000000){
    alert('20MB以内のJPGまたはPNGを選んでください。');return
  }
  showOriginal(URL.createObjectURL(file))
  const id=revision
  $('read').disabled=true
  $('readStatus').textContent='差出人が上部にある場合は「画像全体」を選んでください。'
  try{
    await $('preview').decode()
    if(id===revision)$('read').disabled=false
  }catch{if(id===revision)$('readStatus').textContent='画像を開けません。手入力で続けられます。'}
}
$('read').onclick=async()=>{
  const id=revision
  const before=senderKeys.map(k=>$(k).value)
  if(before.some(Boolean)&&!confirm('読み取った候補で差出人欄を置き換えますか？'))return
  $('read').disabled=true
  $('readStatus').textContent='読み取り中…'
  try{
    $('assist').hidden=true
    $('transcript').hidden=true
    const {recognize}=await import('./recognize.js')
    if(id!==revision)return
    const result=await recognize($('preview'),$('crop').value,percent=>{
      if(id===revision)$('readStatus').textContent='読み取り中… '+percent+'%'
    })
    if(id!==revision)return
    $('rawText').textContent=result.text
    $('transcript').hidden=!result.text
    $('assist').hidden=!enabled||!result.text
    const data=result.fields
    if(!Object.values(data).some(Boolean)){
      $('readStatus').textContent='差出人を特定できませんでした。範囲を変えるか、手入力で続けてください。'
      return
    }
    senderKeys.forEach((k,i)=>{if($(k).value===before[i])$(k).value=data[k]})
    changed()
    $('readStatus').textContent='原本と見比べて修正し、反映してください。'
  }catch(error){if(id===revision)$('readStatus').textContent=(error.notice||'読み取れませんでした。')+'手入力で続けられます。'}
  finally{if(id===revision)$('read').disabled=false}
}
$('assist').onclick=()=>{
  $('payload').value=$('rawText').textContent.slice(0,1500)
  $('review').showModal()
}
$('cancelText').onclick=()=>$('review').close()
$('review').onclose=()=>$('payload').value=''
$('sendText').onclick=async()=>{
  const text=$('payload').value.trim()
  if(!text){$('payload').focus();return}
  const id=revision
  const before=senderKeys.map(k=>$(k).value)
  $('review').close()
  $('read').disabled=$('assist').disabled=true
  $('readStatus').textContent='AIで整理しています…'
  try{
    const data=await post({text})
    if(id!==revision)return
    if(!senderKeys.some(k=>data[k])){
      $('readStatus').textContent='AIで特定できませんでした。現在の入力を残しました。'
      return
    }
    senderKeys.forEach((key,i)=>{if($(key).value===before[i])$(key).value=data[key]})
    changed()
    $('readStatus').textContent='AIの候補です。空欄や誤りを原本と照合してください。'
  }catch(error){
    if(id===revision)$('readStatus').textContent=(error.notice||'整理できませんでした。')+'現在の入力を残しました。'
  }finally{
    if(id===revision)$('read').disabled=$('assist').disabled=false
  }
}
function addDesign(design){
  designs.push(design)
  selected=designs.length-1
  draw()
  $('cards').lastChild.scrollIntoView({block:'nearest'})
}
$('extra').onclick=()=>{
  addDesign({src:'extra.svg',style:'gold',name:'初日の出と羊'})
  $('extra').hidden=true
}
$('generate').onclick=()=>{
  $('artStyle').value=designs[selected].kind||designs[selected].style
  $('art').showModal()
}
$('cancelArt').onclick=()=>$('art').close()
$('sendArt').onclick=async()=>{
  const kind=$('artStyle').value
  const label=$('artStyle').selectedOptions[0].textContent
  $('art').close()
  $('generate').disabled=true
  $('generate').lastChild.textContent='生成中…'
  let src
  try{
    src=await post({style:kind})
    const image=new Image()
    image.src=src
    await image.decode()
    const style=['cut','family'].includes(kind)?kind:'gold'
    addDesign({src,style,kind,name:label+'（AI）'})
    status('絵柄を追加しました')
  }catch(error){
    if(src)URL.revokeObjectURL(src)
    status((error.notice||'生成できませんでした。')+'既存の絵柄は使えます。')
  }finally{
    $('generate').disabled=false
    $('generate').lastChild.textContent='AIで別案を作る'
  }
}
$('drop').after($('original'))
$('notice').textContent='通常の読み取りは端末内で行います。原本と照合してください。'
commit()
try{
  const response=await fetch('/api/ai',{cache:'no-store'})
  enabled=response.ok&&(await response.json()).enabled===true
}catch{enabled=false}
if(enabled){
  $('generate').hidden=false
  $('mode').textContent='端末内OCR ＋ AI'
  $('assist').hidden=!$('rawText').textContent
  $('notice').textContent='原本は端末内で読み取ります。AIで整理する場合のみ、確認した文字を外部に送信します。'
}
