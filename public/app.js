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
let selected=0, values={}, dirty=false, local=true, source='', revision=0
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
document.querySelector('form').oninput=changed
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
async function post(path,data){
  const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!response.ok){
    const problem=await response.json().catch(()=>({}))
    const messages={busy:'処理中です。少し待ってからお試しください。',quota:'API利用枠または回数制限をご確認ください。',access:'APIキーとモデルの利用権限をご確認ください。',size:'画像を小さくして再度お試しください。'}
    throw Object.assign(Error(),{notice:messages[problem.error]})
  }
  return response.json()
}
function closeOriginal(){
  revision++
  $('original').close()
  $('rawText').textContent=''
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
  $('cropLabel').hidden=!local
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
  $('readStatus').textContent=local?'差出人が上部にある場合は「画像全体」を選んでください。':'「読み取る」で原本画像をOpenAIに送信します。API料金が発生します。'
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
    let data
    if(local){
      const {recognize}=await import('./recognize.js')
      if(id!==revision)return
      const result=await recognize($('preview'),$('crop').value,percent=>{
        if(id===revision)$('readStatus').textContent='読み取り中… '+percent+'%'
      })
      if(id!==revision)return
      $('rawText').textContent=result.text
      $('transcript').hidden=!result.text
      data=result.fields
    }else{
      const img=$('preview'),canvas=document.createElement('canvas')
      const scale=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight))
      canvas.width=img.naturalWidth*scale
      canvas.height=img.naturalHeight*scale
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='white'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(img,0,0,canvas.width,canvas.height)
      data=await post('/read',{image:canvas.toDataURL('image/jpeg',.92)})
    }
    if(id!==revision)return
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
$('generate').onclick=async()=>{
  const {style,name}=designs[selected]
  if(!local&&!confirm(name+'の別案を作ります。OpenAIに干支・作風・構図のみ送信します。API料金が発生します。'))return
  $('generate').disabled=true
  $('print').disabled=true
  status('別案を準備中…')
  try{
    const src=local?'extra.svg':(await post('/generate',{style})).src
    const image=new Image()
    image.src=src
    await image.decode()
    designs.push({src,style:local?'gold':style,name:local?'初日の出と羊':'AI 別案 '+(designs.length-2)})
    selected=designs.length-1
    draw()
    $('cards').lastChild.scrollIntoView({block:'nearest'})
    status('絵柄を追加しました')
  }catch(error){status(error.notice||'別案を作れませんでした。再度お試しください。')}
  finally{$('print').disabled=false;$('generate').disabled=local&&designs.length>3}
}
$('drop').after($('original'))

if(document.documentElement.dataset.mode==='server')try{
  const mode=await (await fetch('/mode')).json()
  if(typeof mode.local!=='boolean')throw Error()
  local=mode.local
}catch{local=true}
$('mode').textContent=local?'端末内で処理':'OpenAI API'
$('notice').textContent=local?'画像と入力内容は端末内で処理します。読み取り後は原本と照合してください。':'読取時に原本画像をOpenAIに送信します。'
if(!local)$('generate').lastChild.textContent='AIで別案を作る'
commit()
