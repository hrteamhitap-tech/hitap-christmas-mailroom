import {installCarols} from './carols.js'
import {demoOnly} from './site-mode.js'
import {stickers,maxStickers,cardKinds as labels} from './card-design.js'
import {inkSketch,themes,borders,paperStyles,seals,waxColors,inks,windows,sceneWindows,freshPostcard,paintScene,drawInk,stylePostcard,showSeal,ornamentImage,placeOrnament,placeDefaultStamp,asPostcard,renderPostcard,downloadPostcard} from './postcard.js'
import {demoNotes,localizedNote} from './demo-notes.js'
import {language,localNumber,setLanguage,t} from './language.js'
const byId=id=>document.getElementById(id)
const form=byId('form'),composer=byId('composer'),reader=byId('reader'),search=byId('search'),list=byId('cards')
const isDemo=demoOnly||location.pathname==='/demo'
const messageFilter=byId('message-filter'), queryParams=new URLSearchParams(location.search)
const liveCopy=new Map()
function status(id,key='',values={}){
 liveCopy.set(id,[key,values])
 byId(id).textContent=t(key,values)
}
const L=(th,en)=>language()==='th'?th:en
const seen=new Set()
try{for(const id of JSON.parse(localStorage.getItem('mail-seen')||'[]'))seen.add(id)}catch{}
const display=note=>localizedNote(note,language())
const senderName=note=>note.from||t('เพื่อนคนหนึ่ง')
function cardCount(count,variant='cards'){
 const phrases={cards:['1 ใบ','{count} ใบ'],demo:['การ์ดตัวอย่าง 1 ใบ','การ์ดตัวอย่าง {count} ใบ'],matches:['พบ 1 ใบ','พบ {count} ใบ']}
 return t(phrases[variant][count===1?0:1],{count:localNumber(count)})
}
function readLabel(note){
 const kind=t(labels[note.kind]).toLocaleLowerCase(language())
 return t('อ่าน{kind}ถึง {to} จาก {from}',{kind,to:note.to,from:senderName(note)})
}
let initialLanguage=queryParams.get('lang')
if(!['th','en'].includes(initialLanguage)){
 try{initialLanguage=localStorage.getItem('hitap-mailroom-language')}catch{}
}
setLanguage(initialLanguage)
search.value=queryParams.get('q')||''
if(['wish','thanks'].includes(queryParams.get('type')))messageFilter.value=queryParams.get('type')

let rows=isDemo?[...demoNotes]:[],page=1,ready=isDemo,pending,requestVersion=0,loading=false
let mode='wall',selectedNote,openedNote,draftColor='ivory',draftStickers=[],recentNoteId,selectedStamp=-1,postcard=freshPostcard()
let shelf='',visibleRows=[],sounds=false,audio
const sent=new Set(),savedIDs=new Set()
const storageKey=isDemo?'mailroom-demo-v3':'mailroom-live-v1'
try{
 const prefs=JSON.parse(localStorage.getItem(storageKey)||'{}')
 for(const id of prefs.sent||[])sent.add(id)
 for(const id of prefs.saved||[])savedIDs.add(id)

}catch{}
const pageSize=Number(list.dataset.pageSize)
function fillSnow(field,counts){
 const flurries=[
  {className:'distant',count:counts[0],size:1.4,time:19,drift:34},
  {className:'middle',count:counts[1],size:2.8,time:15,drift:62},
  {className:'nearby',count:counts[2],size:5.4,time:11,drift:88},
 ]
 const flakes=document.createDocumentFragment()
 for(const [layer,{className,count,size,time,drift}] of flurries.entries()){
  for(let i=0;i<count;i++){
   const flake=document.createElement('i'),seed=i+layer*29
   const seconds=time+(seed*13%9)*.9
   const wind=(seed%3===0?-1:1)*(drift+seed*11%37)
   flake.className=className
   flake.style.setProperty('--x',((i*37.13+layer*11.9)%100)+'%')
   flake.style.setProperty('--size',(size+(seed*7%13)/7)+'px')
   flake.style.setProperty('--time',seconds+'s')
   flake.style.setProperty('--delay',-(seconds*((seed*19%79+.5)/79))+'s')
   flake.style.setProperty('--wind',wind+'px')
   flake.style.setProperty('--eddy',(-wind*.27)+'px')
   if(layer===2&&i%3===0)flake.classList.add('crystal')
   flakes.append(flake)
  }
 }
 field.replaceChildren(flakes)
}
fillSnow(document.querySelector('.wall-snow'),[34,23,12])
fillSnow(document.querySelector('.santa-snow'),[37,22,11])
function showReader(){
 openedNote=asPostcard(display(selectedNote))
 byId('kind').textContent=t(labels[openedNote.kind])
 renderPostcard(byId('read-postcard'),openedNote)
 const k=visibleRows.findIndex(n=>n.id===selectedNote.id)
 byId('position').textContent=k<0?'':(k+1)+' / '+visibleRows.length
 byId('back-note').disabled=k<=0;byId('next-note').disabled=k<0||k===visibleRows.length-1
 byId('report').hidden=!shared(selectedNote.id)
 byId('report').textContent=L('แจ้งปัญหา','Report')
 reactionBar()
}
function openNote(note){
 seen.add(note.id)
 try{localStorage.setItem('mail-seen',JSON.stringify([...seen].slice(-2000)))}catch{}
 for(const b of list.children)if(b.dataset.card===note.id)b.classList.remove('unread')
 byId('identity').hidden=true;nickname.value=confirmedName
 selectedNote=note
 failed=false;byId('who').open=false
 showReader()
 syncPeople(note.id)
 status('download-status')
 if(!reader.open)reader.showModal()
 chime('paper')
 reader.scrollTop=0
 updateDeliveryMotion()
}

function makeNote(note){
 const visible=display(note)
 const button=document.createElement('button')
 button.className='note wall-postcard';button.classList.toggle('unread',!seen.has(note.id));button.type='button'
 button.setAttribute('aria-label',readLabel(visible))
 if(note.id&&note.id===recentNoteId)button.classList.add('recent-note')
 const preview=document.createElement('span')
 preview.className='postcard postcard-preview'
 preview.setAttribute('aria-hidden','true')
 renderPostcard(preview,asPostcard(visible),{compact:true})
 button.append(preview);updateTotals(button,note.id)
 button.addEventListener('click',()=>openNote(note))
 return button
}

const stream=byId('falling-cards')
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const drops=[
 {type:'star',label:'ดาวอวยพร'},
 {type:'parcel',label:'กล่องของขวัญ'},
 {type:'globe',label:'ลูกแก้วหิมะ'},
]
const hoverPreference=matchMedia('(hover:hover)')
// Keep each lane clear for the full height of a gift and its tag.
let lanes=[],releaseInterval=950
function sizeSky(){
 const width=stream.clientWidth||window.innerWidth
 const height=stream.clientHeight||620
 const count=Math.max(2,Math.min(6,Math.floor(width/160)))
 const order={2:[0,1],3:[0,2,1],4:[1,3,0,2],5:[1,4,2,0,3],6:[1,4,0,3,5,2]}[count]
 lanes=order.map(n=>100*(n+.5)/count)
 releaseInterval=Math.max(970,Math.ceil(10000*(count===2?145:166)/(.84*height*count)))
 stream.style.setProperty('--lane-width',100/count+'%')
}
const stillPageSize=6
let streamNotes=[],deliveryPage=0,nextDelivery=0,released=0,deliveryPaused=false,deliveryTimer
let recentDeliveries=[]
const recentList=byId('recent-list')
function renderRecent(){
 byId('recent-deliveries').hidden=!recentDeliveries.length
 recentList.replaceChildren(...recentDeliveries.map(note=>{
  const li=document.createElement('li'),button=document.createElement('button'),visible=display(note)
  button.type='button'
  const from=document.createElement('small')
  from.textContent=t('จาก {name}',{name:senderName(visible)})
  button.append(t('ถึง {name}',{name:visible.to}),from)
  button.setAttribute('aria-label',readLabel(visible))
  button.onclick=()=>openNote(note)
  li.append(button);return li
 }))
}
function rememberDelivery(note){
 recentDeliveries=[note,...recentDeliveries.filter(item=>item.id!==note.id)].slice(0,6)
 if(!recentList.contains(document.activeElement))renderRecent()
}
recentList.onfocusout=()=>queueMicrotask(()=>{if(!recentList.contains(document.activeElement))renderRecent()})


function updateDeliveryMotion(){
 const pause=byId('pause-deliveries')
 pause.hidden=motionPreference.matches||!streamNotes.length
 pause.setAttribute('aria-pressed',String(deliveryPaused))
 pause.textContent=t(deliveryPaused?'เล่นต่อ':'หยุดชั่วคราว')
 stream.classList.toggle('delivery-paused',deliveryPaused||reader.open||composer.open||document.hidden)
}

function makeDelivery(index,drop){
 const note=streamNotes[index],visible=display(note)
 const button=document.createElement('button')
 const art=document.createElement('img'),name=document.createElement('span'),trail=document.createElement('span')
 const recipient=document.createElement('span'),sender=document.createElement('span')
 button.type='button';button.className='delivery';button.dataset.type=drop.type
 art.className='delivery-art'
 art.src='/painted-'+drop.type+'.webp';art.alt='';art.draggable=false
 trail.className='delivery-trail';trail.setAttribute('aria-hidden','true')
 name.className='delivery-name'
 button.append(trail,art,name)

 button.dataset.index=String(index)
 const from=senderName(visible)
 button.setAttribute('aria-label',t('{drop} ถึง {to} จาก {from}',{drop:t(drop.label),to:visible.to,from}))
 recipient.className='delivery-recipient';recipient.textContent=t('ถึง {name}',{name:visible.to})
 sender.className='delivery-sender';sender.textContent=t('จาก {name}',{name:from})
 name.append(recipient,sender)
 button.title=recipient.textContent+' · '+sender.textContent
 button.onclick=()=>{
  if(reader.open||composer.open||stream.querySelector('.opening'))return
  if(motionPreference.matches){openNote(note);return}
  button.classList.add('opening')
  setTimeout(()=>{
   button.classList.remove('opening')
   if(mode==='santa'&&button.isConnected&&!reader.open&&!composer.open)openNote(note)
  },230)
 }
 return button
}

function releaseDelivery(age=0){
 const occupied=new Set([...stream.children].map(item=>Number(item.dataset.index)))
 if(occupied.size>=streamNotes.length)return
 let index
 do{index=nextDelivery++%streamNotes.length}while(occupied.has(index))
 const serial=released++
 const button=makeDelivery(index,drops[(serial+Math.floor(serial/lanes.length)*(lanes.length%3===0?1:0))%drops.length])
 button.style.setProperty('--x',(lanes[serial%lanes.length]+Math.random()*1.4-.7)+'%')
 button.style.setProperty('--delay',-age/Number(byId('pace').value)+'ms')
 button.style.setProperty('--tilt',serial%2?'2deg':'-2deg')
 button.addEventListener('animationend',e=>{
  if(e.target===button&&e.animationName==='sleigh-drop'){rememberDelivery(streamNotes[index]);button.remove()}
 })
 stream.append(button)
}

function queueDelivery(){
 if(mode!=='santa'||stream.classList.contains('delivery-paused')||stream.querySelector('.opening,.delivery:focus-visible'))return
 if(hoverPreference.matches&&stream.querySelector('.delivery:hover'))return
 releaseDelivery()
}

function showDeliveries(){
 clearInterval(deliveryTimer)
 stream.replaceChildren()
 const still=motionPreference.matches
 byId('pace').hidden=still
 stream.style.setProperty('--duration',10/Number(byId('pace').value)+'s')
 stream.classList.toggle('delivery-static',still)
 const count=streamNotes.length
 const totalPages=Math.ceil(count/stillPageSize)
 byId('prev-cards').hidden=byId('next-cards').hidden=!still
 byId('prev-cards').disabled=deliveryPage===0
 byId('next-cards').disabled=deliveryPage+1>=totalPages
 byId('santa-page').textContent=count?(still?t('ชุด {page} จาก {total}',{page:localNumber(deliveryPage+1),total:localNumber(totalPages)}):cardCount(count)):''
 byId('santa-status').textContent=count?'':t(!ready?'กำลังโหลดการ์ด…':rows.length?'ไม่พบการ์ดที่ตรงกับการค้นหา':'ยังไม่มีการ์ดให้ซานต้าส่ง')
 if(still){
  const start=deliveryPage*stillPageSize
  for(let i=start;i<Math.min(start+stillPageSize,count);i++)stream.append(makeDelivery(i,drops[i%drops.length]))
 }else if(count){
  nextDelivery=0;released=0
  sizeSky()
  const initialCount=Math.min(count,Math.ceil(9200/releaseInterval))
  for(let i=0;i<initialCount;i++){
   const age=initialCount===1?4200:9200-i*releaseInterval
   releaseDelivery(age)
  }
  deliveryTimer=setInterval(queueDelivery,releaseInterval/Number(byId('pace').value))
 }
 updateDeliveryMotion()
}

if(typeof ResizeObserver!=='undefined'){
 let lastWidth=0
 new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width
  if(width&&lastWidth&&mode==='santa'&&Math.abs(width-lastWidth)>16)showDeliveries()
  if(width)lastWidth=width
 }).observe(stream)
}
function renderSanta(notes){
 streamNotes=[...notes]
 for(let i=streamNotes.length-1;i>0;i--){
  const randomIndex=Math.floor(Math.random()*(i+1))
  ;[streamNotes[i],streamNotes[randomIndex]]=[streamNotes[randomIndex],streamNotes[i]]
 }
 deliveryPage=0;showDeliveries()
}

function syncURL(){
 const url=new URL(location.href)
 const state={lang:language(),view:mode==='santa'?mode:'',q:search.value.trim(),type:messageFilter.value}
 for(const [key,value] of Object.entries(state)){
  if(value)url.searchParams.set(key,value)
  else url.searchParams.delete(key)
 }
 history.replaceState(null,'',url)
}
function setMode(next,{sync=true}={}){
 byId('dense').hidden=next==='santa'

 mode=next
 const isSanta=mode==='santa'
 byId('show-wall').setAttribute('aria-pressed',String(!isSanta))
 byId('show-santa').setAttribute('aria-pressed',String(isSanta))
 byId('wall-view').hidden=isSanta;byId('santa-view').hidden=!isSanta
 if(!isSanta){clearInterval(deliveryTimer);stream.replaceChildren()}
 if(sync)syncURL()
 render()
}
byId('show-wall').onclick=()=>setMode('wall')
byId('show-santa').onclick=()=>{
 setMode('santa')
 byId('santa-view').scrollIntoView({block:'start',behavior:motionPreference.matches?'instant':'smooth'})
}
byId('prev-cards').onclick=()=>{deliveryPage--;showDeliveries()}
byId('next-cards').onclick=()=>{deliveryPage++;showDeliveries()}
byId('pause-deliveries').onclick=()=>{deliveryPaused=!deliveryPaused;updateDeliveryMotion()}
reader.addEventListener('close',updateDeliveryMotion)
composer.addEventListener('close',updateDeliveryMotion)
motionPreference.addEventListener('change',()=>{if(mode==='santa'){deliveryPage=0;showDeliveries()}})
document.addEventListener('visibilitychange',updateDeliveryMotion)

function render(){
 const fold=value=>value.normalize('NFC').trim().toLocaleLowerCase()
 const query=fold(search.value),type=messageFilter.value
 const ranked=[]
 const wishes=rows.filter(r=>r.kind==='wish').length
 byId('stats').textContent=language()==='th'?wishes+' คำอวยพร  ·  '+(rows.length-wishes)+' คำขอบคุณ':wishes+(wishes===1?' wish':' wishes')+'  ·  '+(rows.length-wishes)+(rows.length-wishes===1?' thank-you note':' thank-you notes')
 byId('lamps').replaceChildren(...[[55,67],[80,67],[42,45],[61,39],[75,39],[83,42],[53,42],[68,37],[68,24],[23,48]].slice(0,Math.min(10,Math.ceil(rows.length/20))).map(([x,y],i)=>{
  const light=document.createElement('i');light.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.6+'s';return light
 }))
 for(const k of ['favorites','mine'])byId(k).setAttribute('aria-pressed',String(shelf===k))
 for(const note of rows){
  if(type&&type!==note.kind)continue
  if(shelf==='favorites'&&!savedIDs.has(note.id)||shelf==='mine'&&!sent.has(note.id))continue
  if(!query){ranked.push({note,exact:false});continue}
  const visible=display(note)
  const names=[visible.to,visible.from,note.to,note.from].map(name=>fold(name||''))
  if(names.some(name=>name.includes(query)))ranked.push({note,exact:names.includes(query)})
 }
 if(query)ranked.sort((first,second)=>Number(second.exact)-Number(first.exact))
 const results=ranked.map(({note})=>note)
 visibleRows=results;byId('random').disabled=!results.length
 if(mode==='santa')renderSanta(results)
 else{
  const totalPages=Math.max(1,Math.ceil(results.length/pageSize))
  page=Math.min(page,totalPages)
  const start=(page-1)*pageSize
  list.replaceChildren(...results.slice(start,start+pageSize).map(makeNote))
  byId('pager').hidden=totalPages===1
  byId('prev-page').disabled=page===1
  byId('next-page').disabled=page===totalPages
  byId('page-status').textContent=t('หน้า {page} จาก {total}',{page:localNumber(page),total:localNumber(totalPages)})
 }
 byId('count').textContent=ready?cardCount(results.length,query||type||shelf?'matches':isDemo?'demo':'cards'):t('กำลังโหลดการ์ด…')
 const empty=byId('empty')
 empty.hidden=results.length>0||!ready||loading
 byId('empty-copy').textContent=t(rows.length?'ไม่พบการ์ดที่ตรงกับการค้นหา':'ยังไม่มีการ์ดบนกำแพง')
 byId('first-card').hidden=Boolean(rows.length)
 list.setAttribute('aria-busy',String(!ready))
}

async function load(){
 if(isDemo||loading)return
 const version=++requestVersion, hadCards=ready
 loading=true
 try{
  let before=0
  if(ready&&byId('retry').hidden){
   const check=await fetch('/api/cards?ids=1')
   if(check.ok){
    const {ids}=await check.json()
    if(Array.isArray(ids)&&ids.length===rows.length&&ids.every((id,i)=>rows[i].id===id)){loading=false;return}
   }
  }
  const cards=[]
  do{
   const response=await fetch('/api/cards?before='+before+(before?'&batch=100':''))
   if(!response.ok)throw Error('Unreadable cards')
   const batch=await response.json()
   cards.push(...batch.cards);before=batch.next
   if(version!==requestVersion)return
   if(!ready){rows=[...cards];ready=true;render()}
  }while(before!==null)
  loading=false
  recentDeliveries=recentDeliveries.filter(n=>cards.some(c=>c.id===n.id));renderRecent()
  if(reader.open&&!cards.some(c=>c.id===selectedNote.id))reader.close()
  if(!hadCards||cards.length!==rows.length||cards.some((n,i)=>n.id!==rows[i]?.id)){
   rows=cards;render()
  }else if(search.value||messageFilter.value)render()
  if(!byId('retry').hidden)status('feedback')
  byId('retry').hidden=true
 }catch{
  if(version!==requestVersion)return
  loading=false
  status('feedback','โหลดการ์ดไม่สำเร็จ ลองใหม่ได้')
  byId('retry').hidden=false
  if(ready)render()
 }
}
const cover=byId('postcard-art'),layer=byId('sticker-layer'),pad=byId('signature-pad')
function readDraft(){
 const fields=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]))
 return {...fields,color:draftColor,stickers:draftStickers.map(mark=>mark.key),layout:draftStickers.map(mark=>({...mark})),postcard:structuredClone(postcard)}
}

let sealChoice='star',undoStack=[]
const placement=byId('placement-zone')
function setPlacement(active){
 placement.hidden=!active
 byId('tap-place').setAttribute('aria-pressed',String(active))
 status('placement-status',active?'แตะตำแหน่งบนการ์ดเพื่อวางภาพ':'')
}
let redoStack=[]
function snapshot(){
 return {color:draftColor,layout:structuredClone(draftStickers),postcard:structuredClone(postcard),selected:selectedStamp,sealChoice}
}
function historyButtons(){
 byId('undo-sticker').disabled=!undoStack.length
 byId('redo').disabled=!redoStack.length
}
function rememberDecoration(){
 undoStack.push(snapshot())
 if(undoStack.length>20)undoStack.shift()
 redoStack=[];historyButtons()
}
function restore(s){
 draftColor=s.color;postcard=structuredClone(s.postcard);draftStickers=structuredClone(s.layout)
 selectedStamp=s.selected;sealChoice=s.sealChoice
 pad.hidden=!postcard.signature.length
 byId('sign-card').setAttribute('aria-expanded',String(!pad.hidden));byId('clear-signature').disabled=pad.hidden
 syncOptions();renderRecommended();setPlacement(false);penMode(false)
 drawLayout();drawInk(pad,postcard);inkSketch(sketch,postcard);updatePreview();historyButtons();saveDraft()
}
function rewind(from,to){
 if(!from.length)return
 to.push(snapshot());restore(from.pop())
}
byId('undo-sticker').onclick=()=>rewind(undoStack,redoStack)
byId('redo').onclick=()=>rewind(redoStack,undoStack)
byId('clear-decor').onclick=()=>{
 rememberDecoration()
 restore({...snapshot(),layout:[],selected:-1,postcard:{...postcard,seal:'none',paths:[]}})
}
byId('fresh').onclick=()=>{
 if(!confirm(L('ล้างข้อความและร่างที่บันทึกไว้ทั้งหมดในใบนี้?','Discard this draft and start over?')))return
 form.reset();updatePresetLabel();undoStack=[];redoStack=[];pending=null
 restore({color:'ivory',layout:[],selected:-1,postcard:freshPostcard(),sealChoice:'star'})
 try{localStorage.removeItem(draftKey)}catch{};setEditor('style');form.elements.to.focus()
}
function align(mark){
 const card=byId('postcard'),w=card.clientWidth
 if(!w)return
 const rad=Math.abs(mark.angle)*Math.PI/180
 const factor=(Math.abs(Math.cos(rad))+Math.abs(Math.sin(rad)))*.5
 const h=mark.zone==='paper'?card.clientHeight-cover.clientHeight:cover.clientHeight
 const margin=Math.min(.49,Math.max(.08,mark.size*factor+.01))
 const vertical=Math.min(.49,Math.max(.08,margin*w/Math.max(1,h)))
 mark.x=Math.min(1-margin,Math.max(margin,mark.x))
 mark.y=Math.min(1-vertical,Math.max(vertical,mark.y))
}
function checkWriting(){
 const fields=[...document.querySelectorAll('#postcard input,#wish-body')].filter(n=>n.value).map(n=>n.getBoundingClientRect())
 byId('overlap').hidden=![...layer.children].some(node=>{
  const r=node.getBoundingClientRect()
  return fields.some(f=>r.right>f.left&&f.right>r.left&&r.bottom>f.top&&f.bottom>r.top)
 })
}
function duplicate(i){
 if(draftStickers.length>=maxStickers)return
 rememberDecoration()
 const mark={...draftStickers[i]};mark.x+=mark.x>.75?-.1:.1;align(mark)
 draftStickers.push(mark);selectedStamp=draftStickers.length-1;drawLayout();saveDraft()
}
function setEditor(panel){
 for(const button of document.querySelectorAll('[data-editor]')){
  const selected=button.dataset.editor===panel
  button.setAttribute('aria-pressed',String(selected))
  byId(button.getAttribute('aria-controls')).hidden=!selected
 }
 if(panel!=='ornaments'){setPlacement(false);penMode(false)}
}
for(const button of document.querySelectorAll('[data-editor]'))button.onclick=()=>setEditor(button.dataset.editor)

function selectStamp(index){
 selectedStamp=index
 for(const [i,node] of [...layer.children].entries()){
  node.dataset.selected=String(i===index)
  node.setAttribute('aria-pressed',String(i===index))
 }
 byId('sticker-tools').hidden=index<0
 byId('duplicate').disabled=draftStickers.length>=maxStickers
 const mark=draftStickers[index]
 if(mark){
  byId('sticker-size').value=(mark.size*100).toFixed(1)
  byId('sticker-angle').value=mark.angle
  byId('move-sticker').textContent=t(mark.zone==='paper'?'ย้ายไปที่ฉาก':'ย้ายไปที่กระดาษ')
  byId('layer-sticker').disabled=index===draftStickers.length-1
  byId('back-sticker').disabled=index===0
 }
}

function placementBounds(){
 return {art:cover.getBoundingClientRect(),card:byId('postcard').getBoundingClientRect()}
}

function moveMark(mark,x,y,{art,card}){
 const paper=y>=art.bottom
 const top=paper?art.bottom:art.top
 const height=paper?card.bottom-art.bottom:art.height
 const clamp=value=>Math.max(.08,Math.min(.92,value))
 mark.x=clamp((x-card.left)/card.width);mark.y=clamp((y-top)/height)
 mark.zone=paper?'paper':'scene'
 if(Math.abs(mark.x-.5)<.021)mark.x=.5
 layer.classList.toggle('center-line',mark.x===.5)
 align(mark)
}

function drawLayout(){
 layer.replaceChildren(...draftStickers.map((mark,i)=>{
  const button=document.createElement('button')
  button.type='button';button.className='placed-sticker'
  button.setAttribute('aria-label',t('{name} ชิ้นที่ {index} ใช้ปุ่มลูกศรเพื่อเลื่อน',{name:t(stickers[mark.key][1]),index:localNumber(i+1)}))
  align(mark);button.append(ornamentImage(mark.key));placeOrnament(button,mark)
  button.onclick=()=>{setEditor('ornaments');selectStamp(i)}
  let drag,pinch,lastTap=0
  const touches=new Map()
  function pair(){
   const [a,b]=touches.values(),x=a.x-b.x,y=a.y-b.y
   return {len:Math.max(1,Math.hypot(x,y)),angle:Math.atan2(y,x)*180/Math.PI}
  }
  button.ondblclick=e=>{if(e.pointerType!=='touch')duplicate(i)}
  button.onpointerdown=e=>{
   if(e.button!==0)return
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(touches.size===2){rememberDecoration();pinch={...pair(),size:mark.size,rotation:mark.angle};button.setPointerCapture(e.pointerId);drag=null;return}
   selectStamp(i)
   const rect=button.getBoundingClientRect()
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:rect.x+rect.width/2-e.clientX,dy:rect.y+rect.height/2-e.clientY,recorded:false}
   button.setPointerCapture(e.pointerId)
  }
  button.onpointermove=e=>{
   if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pinch&&touches.size===2){
    const now=pair()
    mark.size=Math.min(.3,Math.max(.08,pinch.size*now.len/pinch.len))
    mark.angle=Math.round((pinch.rotation+now.angle-pinch.angle+900)%360-180)
    align(mark);placeOrnament(button,mark);selectStamp(i);return
   }
   if(drag?.id!==e.pointerId)return
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return
   if(!drag.recorded){rememberDecoration();drag.recorded=true}
   moveMark(mark,e.clientX+drag.dx,e.clientY+drag.dy,placementBounds())
   placeOrnament(button,mark)
   byId('move-sticker').textContent=t(mark.zone==='paper'?'ย้ายไปที่ฉาก':'ย้ายไปที่กระดาษ')
  }
  button.onpointerup=e=>{
   if(e.pointerType==='touch'&&drag&&!drag.recorded){
    if(Date.now()-lastTap<320){lastTap=0;duplicate(i)}else lastTap=Date.now()
   }
  }
  button.onlostpointercapture=e=>{touches.delete(e.pointerId);pinch=null;drag=null;layer.classList.remove('center-line');checkWriting();saveDraft()}
  button.onkeydown=e=>{
   const moves={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}
   if(!Object.hasOwn(moves,e.key))return
   e.preventDefault();setEditor('ornaments');selectStamp(i);rememberDecoration()
   const [dx,dy]=moves[e.key],rect=button.getBoundingClientRect()
   moveMark(mark,rect.x+rect.width/2+dx,rect.y+rect.height/2+dy,placementBounds())
   placeOrnament(button,mark);selectStamp(i)
  }
  return button
 }))
 selectStamp(selectedStamp);checkWriting()
 byId('sticker-count').textContent=t('{count} จาก {total} ชิ้น',{count:localNumber(draftStickers.length),total:localNumber(maxStickers)})
 for(const button of document.querySelectorAll('[data-ornament]'))button.disabled=draftStickers.length>=maxStickers
}

function updatePreview(){
 const note=readDraft()
 stylePostcard(byId('postcard'),note)
 paintScene(byId('postcard-scene'),note)
 showSeal(byId('postcard-seal'),note)
 showSeal(byId('seal-preview'),{...note,postcard:{...note.postcard,seal:sealChoice}})
 byId('remove-seal').hidden=postcard.seal==='none'
 byId('lettering').value=postcard.face||'print'
 byId('texture').value=postcard.texture||'grain'
 byId('foil').checked=!!postcard.foil
 const activeWindows=sceneWindows(draftColor)
 byId('village-lights').hidden=byId('village-hint').hidden=!activeWindows.length
 for(const [i,window] of activeWindows.entries()){
  const button=byId('village-lights').children[i]
  button.style.left=window.x*100+'%';button.style.top=window.y*100+'%'
  button.setAttribute('aria-label',t(window.label))
  button.setAttribute('aria-pressed',String(Boolean(postcard.lights&(1<<i))))
 }
 const input=byId('wish-body')
 input.style.height='auto'
 input.style.height=input.scrollHeight+'px'
 for(const button of byId('colors').children)button.setAttribute('aria-pressed',String(button.dataset.color===draftColor))
}

function validateDraft(){
 const note=readDraft()
 if(!note.to||!note.body){
  const field=note.to?'body':'to'
  form.elements[field].focus()
  status('send-status',note.to?'เขียนข้อความก่อน':'กรอกชื่อผู้รับก่อน')
  return null
 }
 return form.reportValidity()?note:null
}

for(const [key,palette] of Object.entries(themes)){
 const button=document.createElement('button')
 button.type='button';button.dataset.color=key;button.textContent=palette.name
 const image=new Image()
 image.src=palette.asset;image.alt=''
 const label=document.createElement('span')
 label.textContent=t(palette.name)
 button.replaceChildren(image,label)
 button.onclick=()=>{
  rememberDecoration();const previous=themes[draftColor]
  if(postcard.border===previous.border)postcard.border=palette.border
  if(postcard.sealColor===previous.sealColor)postcard.sealColor=palette.sealColor
  draftColor=key;syncOptions();renderRecommended();updatePreview()
 }
 byId('colors').append(button)
}
const recommended={
 ivory:['house','letter','snowflake','snowman','sled'],
 berry:['berries','bow','bell','candle','gift'],
 navy:['moon','star','sparkles','deer','snowflake'],
 pine:['cone','berries','candle','bear','letter'],
}
function makeOrnamentButton(key){
 const button=document.createElement('button')
 button.type='button';button.dataset.ornament=key
 button.title=t(stickers[key][1]);button.setAttribute('aria-label',button.title)
 button.append(ornamentImage(key))
 button.disabled=draftStickers.length>=maxStickers
 button.onclick=()=>{
  if(draftStickers.length>=maxStickers)return
  rememberDecoration();setPlacement(false)
  const item=placeDefaultStamp(key,draftStickers.length)
  if(['tape','ribbon','hitap','rubber'].includes(key)){item.size=.26;item.x=.76;item.y=.66}
  draftStickers.push(item)
  selectedStamp=draftStickers.length-1;drawLayout()
  if(button.disabled)byId('tap-place').focus()
 }
 return button
}
function renderRecommended(){
 byId('recommended-stickers').replaceChildren(...(recommended[draftColor]||['bird','cane','wreath','horse','lantern']).map(makeOrnamentButton))
}
function adjustSelected(change,record=true){
 const mark=draftStickers[selectedStamp]
 if(!mark)return
 if(record)rememberDecoration()
 change(mark);align(mark);placeOrnament(layer.children[selectedStamp],mark);selectStamp(selectedStamp);checkWriting()
}
byId('tap-place').onclick=()=>{
 const active=placement.hidden
 setPlacement(active)
 if(active)byId('postcard').scrollIntoView({block:'nearest'})
}
placement.onclick=event=>{
 adjustSelected(mark=>moveMark(mark,event.clientX,event.clientY,placementBounds()))
 setPlacement(false);status('placement-status','วางภาพแล้ว')
 byId('tap-place').focus({preventScroll:true})
}
byId('rotate-sticker').onclick=()=>adjustSelected(mark=>{mark.angle=(mark.angle+195)%360-180})
byId('shrink-sticker').onclick=()=>adjustSelected(mark=>{mark.size=Math.max(.08,mark.size-.025)})
byId('grow-sticker').onclick=()=>adjustSelected(mark=>{mark.size=Math.min(.3,mark.size+.025)})
byId('sticker-size').oninput=event=>adjustSelected(mark=>{mark.size=Number(event.target.value)/100},false)
byId('sticker-angle').oninput=event=>adjustSelected(mark=>{mark.angle=Number(event.target.value)},false)
for(const id of ['sticker-size','sticker-angle']){
 const slider=byId(id)
 slider.onpointerdown=rememberDecoration
 slider.onkeydown=event=>{if(/^(Arrow|Page|Home|End)/.test(event.key)&&!event.repeat)rememberDecoration()}
}
byId('locate-sticker').onclick=()=>{
 const button=layer.children[selectedStamp]
 button.scrollIntoView({block:'center'})
 button.focus({preventScroll:true})
}
byId('move-sticker').onclick=()=>adjustSelected(mark=>{
 mark.zone=mark.zone==='paper'?'scene':'paper'
 mark.x=mark.zone==='paper'?.84:mark.x
 mark.y=mark.zone==='paper'?.76:.38
})
function reorderSelected(index){
 rememberDecoration()
 const [mark]=draftStickers.splice(selectedStamp,1)
 draftStickers.splice(index,0,mark)
 selectedStamp=index
 drawLayout()
 layer.children[index].focus({preventScroll:true})
}
byId('layer-sticker').onclick=()=>reorderSelected(draftStickers.length-1)
byId('back-sticker').onclick=()=>reorderSelected(0)
byId('duplicate').onclick=()=>{if(selectedStamp>=0)duplicate(selectedStamp)}
byId('remove-sticker').onclick=()=>{
 rememberDecoration();setPlacement(false)
 draftStickers.splice(selectedStamp,1);selectedStamp=Math.min(selectedStamp,draftStickers.length-1);drawLayout()
 if(selectedStamp<0)byId('recommended-stickers').firstElementChild.focus()
}
const options=[
 ['paper-tone','paper',paperStyles],['postcard-border','border',borders],['seal-shape','seal',seals],
 ['seal-color','sealColor',waxColors],['signature-ink','signatureInk',inks],
]
function syncOptions(){
 for(const [id,key] of options)byId(id).value=key==='seal'?sealChoice:postcard[key]
}
function localizeEditor(){
 for(const [id,,choices] of options){
  const field=byId(id)
  field.replaceChildren(...Object.entries(choices).filter(([key])=>id!=='seal-shape'||key!=='none')
   .map(([value,label])=>new Option(t(Array.isArray(label)?label[0]:label),value)))
 }
 syncOptions()
 for(const button of byId('colors').children)button.lastChild.textContent=t(themes[button.dataset.color].name)
 byId('sticker-picker').replaceChildren(...Object.keys(stickers).slice(0,40).map(makeOrnamentButton))
 byId('specials').replaceChildren(...Object.keys(stickers).slice(40).map(makeOrnamentButton))
 renderRecommended()
 drawLayout()
 if(composer.open)updatePreview()
}
for(const [id,key] of options)byId(id).onchange=()=>{
 rememberDecoration();if(key==='seal')sealChoice=byId(id).value
 else postcard[key]=byId(id).value
 status('seal-status');updatePreview();drawInk(pad,postcard)
}
byId('press-seal').onclick=()=>{
 rememberDecoration();postcard.seal=sealChoice
 updatePreview();status('seal-status','ประทับตราแล้ว')
 if(!motionPreference.matches)byId('postcard-seal').animate([
  {transform:'translateY(-5px) scale(1.13)',opacity:.32},
  {transform:'translateY(0) scale(.93)',opacity:1,offset:.65},
  {transform:'scale(1)',opacity:1},
 ],{duration:260,easing:'ease-out'})
}
byId('remove-seal').onclick=()=>{
 rememberDecoration();postcard.seal='none';updatePreview();status('seal-status','เอาตราออกแล้ว')
 byId('press-seal').focus()
}
localizeEditor()
for(const i of windows.keys()){
 const button=document.createElement('button')
 button.type='button'
 button.onclick=()=>{rememberDecoration();postcard.lights^=1<<i;updatePreview()}
 byId('village-lights').append(button)
}
byId('sign-card').onclick=()=>{
 pad.hidden=false
 byId('sign-card').setAttribute('aria-expanded','true')
 pad.scrollIntoView({block:'nearest'})
}
let inputStroke
function signaturePoint(event){
 const rect=pad.getBoundingClientRect()
 return [event.clientX-rect.left,event.clientY-rect.top].map((value,i)=>
  Math.round(Math.max(0,Math.min(1,value/(i?rect.height:rect.width)))*1000))
}
pad.onpointerdown=event=>{
 if(event.button!==0||inputStroke||postcard.signature.length>=12||
    postcard.signature.reduce((n,stroke)=>n+stroke.length,0)>=419)return
 rememberDecoration();const stroke=[signaturePoint(event)]
 postcard.signature.push(stroke)
 inputStroke={id:event.pointerId,stroke,remaining:420-postcard.signature.reduce((n,line)=>n+line.length,0)}
 pad.setPointerCapture(event.pointerId)
 byId('clear-signature').disabled=false;drawInk(pad,postcard)
}
pad.onpointermove=event=>{
 if(inputStroke?.id!==event.pointerId||!inputStroke.remaining)return
 const point=signaturePoint(event),last=inputStroke.stroke.at(-1)
 if(Math.hypot(point[0]-last[0],point[1]-last[1])<7)return
 inputStroke.stroke.push(point);inputStroke.remaining--;drawInk(pad,postcard)
}
pad.onlostpointercapture=()=>{inputStroke=null}
byId('clear-signature').onclick=()=>{
 rememberDecoration();inputStroke=null;postcard.signature=[];byId('clear-signature').disabled=true;drawInk(pad,postcard)
}
for(const button of document.querySelectorAll('[data-starter]'))button.onclick=()=>{
 const input=byId('wish-body')
 const start=input.selectionStart,end=input.selectionEnd
 const room=input.maxLength-input.value.length+end-start
 if(room>0)input.setRangeText((language()==='en'?button.dataset.enStarter:button.dataset.starter).slice(0,room),start,end,'end')
 updatePreview();input.focus()
}
form.addEventListener('input',e=>{
 if(['lettering','texture','foil'].includes(e.target.id))rememberDecoration()
 if(e.target.id==='lettering')postcard.face=e.target.value
 if(e.target.id==='texture')postcard.texture=e.target.value
 if(e.target.id==='foil')postcard.foil=e.target.checked
 updatePreview();checkWriting()
})
async function saveImage(button,output,note){
 const setStatus=key=>status(output.id,key)
 button.disabled=true;setStatus('')
 try{await downloadPostcard(note);setStatus('ไฟล์ JPG พร้อมแล้ว')}
 catch{setStatus('สร้างไฟล์ JPG ไม่สำเร็จ ลองใหม่ได้')}
 finally{button.disabled=false}
}
byId('download-draft').onclick=()=>{
 const draft=validateDraft()
 if(draft)saveImage(byId('download-draft'),byId('send-status'),draft)
}
byId('download-note').onclick=()=>{if(openedNote)saveImage(byId('download-note'),byId('download-status'),openedNote)}

function openComposer(){
 if(composer.open)return
 composer.showModal();composer.scrollTop=0;updatePreview();drawLayout();updateDeliveryMotion()
}
byId('write').onclick=byId('first-card').onclick=openComposer
for(const button of document.querySelectorAll('[data-language]'))button.onclick=()=>{
 const next=button.dataset.language
 if(next===language())return
 setLanguage(next)
 updatePresetLabel()
 try{localStorage.setItem('hitap-mailroom-language',next)}catch{}
 syncURL();localizeEditor();render();renderRecent()
 if(reader.open)showReader()
 for(const [id,[key,values]] of liveCopy)status(id,key,values)
}

for(const button of document.querySelectorAll('.close'))button.onclick=()=>button.closest('dialog').close()
search.oninput=messageFilter.onchange=()=>{page=1;syncURL();render()}
function changePage(direction){
 page+=direction;render()
 byId('board-title').focus({preventScroll:true})
 byId('board').scrollIntoView({block:'start'})
}
byId('prev-page').onclick=()=>changePage(-1)
byId('next-page').onclick=()=>changePage(1)
byId('retry').onclick=load
form.addEventListener('submit',async e=>{
 e.preventDefault()
 const submit=form.querySelector('[type=submit]')
 if(submit.disabled)return
 const note=validateDraft()
 if(!note)return
 saveDraft();renderPostcard(byId('proof-card'),note);byId('proof').showModal();chime('paper')
})
let sending=false
const dispatch=byId('dispatch')
dispatch.oncancel=e=>{if(sending)e.preventDefault()}
for(const envelope of byId('envelopes').children)envelope.onclick=()=>{
 for(const b of byId('envelopes').children)b.setAttribute('aria-pressed',String(b===envelope))
 byId('letter').style.setProperty('--fold',envelope.dataset.paper);chime('paper')
}
byId('stamp').onclick=()=>{
 const note=readDraft()
 if(note.postcard.seal==='none')note.postcard.seal=sealChoice
 showSeal(byId('wax'),note)
 byId('stamp').hidden=true;byId('drop').hidden=false;byId('drop').focus();chime('wax')
}
dispatch.onclose=()=>{
 byId('wax').hidden=true;byId('stamp').hidden=false;byId('drop').hidden=true
 dispatch.classList.remove('posting')
}
byId('drop').onclick=()=>sendCard(true)
byId('skip').onclick=()=>sendCard(false)
const times=[]
async function sendCard(animate){
 if(sending||!dispatch.open)return
 const note=validateDraft()
 if(!note)return
 const submit=form.querySelector('[type=submit]')
 const now=Date.now()
 while(times.length&&times[0]<now-15000)times.shift()
 if(times.length>=4){dispatch.close();byId('send-status').textContent=language()==='th'?'รอสักครู่แล้วลองอีกครั้ง':'Please wait a few seconds before sending again.';return}
 sending=true
 for(const b of dispatch.querySelectorAll('button'))b.disabled=true
 if(animate&&!motionPreference.matches){
  dispatch.classList.add('posting')
  await new Promise(resolve=>setTimeout(resolve,640))
 }
 const signature=JSON.stringify(note)
 if(pending?.signature!==signature)pending={signature,id:crypto.randomUUID()}
 submit.disabled=true;status('send-status','กำลังส่งการ์ด…')
 try{
  const card={...note,id:pending.id,design:'fir',ink:'pine',seal:'fir'}
  let saved={...card,demo:true}
  if(!isDemo){
   const response=await fetch('/api/cards',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(card)})
   if(!response.ok)throw Error(response.status===403?'closed':response.status===429?'slow':'save')
   saved=await response.json()
  }
  const reloadAfterPost=loading
  requestVersion++;loading=false;ready=true
  previousStyle={...snapshot(),sender:note.from,kind:note.kind,selected:-1}
  byId('reuse').hidden=false
  if(!saved.pending)rows=[saved,...rows.filter(row=>row.id!==saved.id)]
  times.push(now);sent.add(card.id);prefsSave();shelf='';dispatch.close();chime('bell')
  pending=null;status('send-status');status('seal-status')
  clearTimeout(draftTimer)
  try{localStorage.removeItem(draftKey)}catch{}
  form.reset();updatePresetLabel();draftStickers=[];draftColor='ivory';selectedStamp=-1
  postcard=freshPostcard();sealChoice='star';undoStack=[];redoStack=[];historyButtons()
  inkSketch(sketch,postcard);syncOptions();renderRecommended();setEditor('style');byId('undo-sticker').disabled=true
  byId('clear-signature').disabled=true;pad.hidden=true
  byId('sign-card').setAttribute('aria-expanded','false');drawInk(pad,postcard);composer.close()
  if(saved.pending){
   byId('feedback').textContent=L('ส่งแล้ว รอผู้ดูแลตรวจสอบก่อนแสดงบนกำแพง','Sent for approval before publication.')
   byId('feedback').scrollIntoView({block:'center'});return
  }
  recentNoteId=saved.id
  setTimeout(()=>{
   if(recentNoteId!==saved.id)return
   recentNoteId=null;list.querySelector('.recent-note')?.classList.remove('recent-note')
  },5200)
  search.value='';messageFilter.value='';page=1;syncURL();render()
  status('feedback','ส่งการ์ดถึง {to} แล้ว',{to:saved.to})
  if(mode==='santa')openNote(saved)
  else {
   const first=list.firstElementChild
   first?.scrollIntoView({block:'center'})
   first?.focus({preventScroll:true})
  }
  if(reloadAfterPost)load()
 }catch(error){dispatch.close()
 if(['closed','slow'].includes(error.message))byId('send-status').textContent=error.message==='closed'?L('อยู่นอกช่วงรับการ์ด','Submissions are closed.'):L('ลองใหม่ในอีกสักครู่','Try again shortly.')
 else status('send-status','ส่งการ์ดไม่สำเร็จ กรุณาลองอีกครั้ง')}
 finally{
  sending=false;submit.disabled=false
  for(const b of dispatch.querySelectorAll('button'))b.disabled=false
 }
}
if(isDemo){
 byId('preview-notice').hidden=demoOnly
 byId('preview-notice').querySelector('a').hidden=demoOnly
 status('posting-notice','เก็บฉบับร่างไว้ในเครื่องนี้ การ์ดที่ทดลองส่งจะหายเมื่อรีเฟรชหน้า')
}
function chime(kind){
 if(!sounds)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const start=audio.currentTime
  if(kind==='paper'){
   const buffer=audio.createBuffer(1,Math.round(audio.sampleRate*.18),audio.sampleRate)
   const data=buffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.035*Math.sin(i/data.length*Math.PI)
   const src=audio.createBufferSource();src.buffer=buffer;src.connect(audio.destination);src.start();return
  }
  for(const [i,hz] of (kind==='wax'?[135]:[880,1318,1760]).entries()){
   const osc=audio.createOscillator(),gain=audio.createGain(),when=start+i*.09
   osc.frequency.value=hz;gain.gain.setValueAtTime(.055,when)
   gain.gain.exponentialRampToValueAtTime(.0001,when+(kind==='wax'?.12:.75))
   osc.connect(gain).connect(audio.destination);osc.start(when);osc.stop(when+.8)
  }
 }catch{}
}
installCarols(byId('carols'),byId('sound'),active=>{sounds=active})
byId('press-seal').addEventListener('click',()=>chime('wax'))
for(const k of ['favorites','mine'])byId(k).onclick=()=>{shelf=shelf===k?'':k;page=1;render()}
byId('random').onclick=()=>{if(visibleRows.length)openNote(visibleRows[Math.floor(Math.random()*visibleRows.length)])}
const icons=['❤️','🫶','🎄','😂','✨']
const counts=new Map(),people=new Map()
const nickname=byId('nickname')
let visitor=crypto.randomUUID(),busy=false,revision=0,failed=false
try{
 visitor=localStorage.getItem('mailroom-visitor')||visitor
 localStorage.setItem('mailroom-visitor',visitor)
 nickname.value=localStorage.getItem('mailroom-nick')||''
}catch{}
const shared=id=>isDemo?/^demo-([0-9]|[1-9][0-9])$/.test(id):/^[a-f0-9-]{36}$/.test(id)
function prefsSave(){
 try{localStorage.setItem(storageKey,JSON.stringify({saved:[...savedIDs].filter(shared),sent:[...sent].filter(shared)}))}catch{}
}
const blank=()=>icons.map(()=>0)
function updateTotals(button,id){
 button.dataset.card=id;button.classList.toggle("marked",savedIDs.has(id))
 button.querySelector('.totals')?.remove()
 const totals=counts.get(id)
 if(!totals?.some(Boolean))return
 const bar=document.createElement('span')
 bar.className='totals'
 totals.forEach((n,i)=>{
  if(!n)return
  const item=document.createElement('span')
  item.textContent=icons[i]+' '+n
  bar.append(item)
 })
 button.append(bar)
}
function refreshWall(){
 for(const b of list.children)updateTotals(b,b.dataset.card)
}
async function loadTotals(){
 const version=revision
 try{
  const res=await fetch('/api/reactions')
  if(!res.ok)return
  const data=await res.json()
  if(version!==revision)return
  for(const id of counts.keys())if(shared(id))counts.delete(id)
  for(const {card_id,emoji,total} of data.counts){
   if(!counts.has(card_id))counts.set(card_id,blank())
   counts.get(card_id)[emoji]=total
  }
  refreshWall()
 }catch{}
}
async function syncPeople(id,change){
 if(busy)return
 const writing=change!==undefined,version=++revision
 if(writing)busy=true
 failed=false
 const name=nickname.value.trim()
 if(writing)reactionBar()
 try{
  let group=[]
  if(shared(id)){
   const options={headers:{'X-Visitor':visitor}}
   if(writing){
    options.method='POST';options.headers['Content-Type']='application/json'
    options.body=JSON.stringify({emoji:change,name})
   }
   const res=await fetch('/api/reactions?card='+encodeURIComponent(id),options)
   if(!res.ok)throw Error('sync')
   group=(await res.json()).people
  }else group=writing?(change===null?[]:[{emoji:change,nickname:name,mine:1}]):people.get(id)||[]
  if(version!==revision)return
  people.set(id,group)
  const totals=blank()
  for(const p of group)totals[p.emoji]++
  counts.set(id,totals)
  if(writing&&change!==null&&reader.open&&selectedNote.id===id&&!motionPreference.matches){
   const float=document.createElement('span');float.className='emoji-rise';float.textContent=icons[change]
   byId('reactions').append(float);setTimeout(()=>float.remove(),950)
  }
  refreshWall()
 }catch{if(version===revision)failed=true}
 finally{
  if(writing)busy=false
  if(version===revision&&selectedNote?.id===id)reactionBar()
  else if(writing&&reader.open)syncPeople(selectedNote.id)
 }
}
function reactionBar(){
 const id=selectedNote.id,english=language()==='en',panel=byId('reactions')
 const group=people.get(id)||[],mine=group.find(p=>p.mine),totals=counts.get(id)||blank()
 const loading=shared(id)&&!people.has(id)
 byId('sharing-note').hidden=!shared(id);byId('private-note').hidden=shared(id)
 nickname.setAttribute('aria-describedby',shared(id)?'sharing-note':'private-note')
 const texts=english?['Love','Thanks','Merry Christmas','Funny','Sending joy','Save on this device']:['ประทับใจ','ขอบคุณนะ','สุขสันต์วันคริสต์มาส','ขำมาก','ส่งความสุข','เก็บไว้ในเครื่อง']
 const focus=[...panel.querySelectorAll('button')].indexOf(document.activeElement)
 for(const old of panel.querySelectorAll('button'))old.remove()
 for(const [i,symbol] of [...icons,'♡'].entries()){
  const save=i===5,active=save?savedIDs.has(id):mine?.emoji===i
  const button=document.createElement('button')
  button.textContent=save?(active?'♥ ':'♡ ')+(english?'Save':'เก็บไว้'):symbol+(totals[i]?' '+totals[i]:'')
  button.setAttribute('aria-label',texts[i]+(save?'':' '+totals[i]));button.title=texts[i]
  button.setAttribute('aria-pressed',String(active))
  button.disabled=!save&&(busy||loading)
  button.onclick=()=>{
   if(!save){
    if(!byId('identity').hidden){identify(i);return}
    if(!identityKnown&&!active){identify(i);return}
    syncPeople(id,active?null:i);return
   }
   if(active)savedIDs.delete(id);else savedIDs.add(id)
   prefsSave();refreshWall()
   reactionBar()
   if(shelf==='favorites'){render();showReader()}
  }
  panel.append(button)
 }
 panel.querySelectorAll("button")[focus]?.focus({preventScroll:true})
 byId('response-status').textContent=failed?(english?'Could not sync. Retrying…':'เชื่อมต่อไม่ได้ กำลังลองใหม่…'):busy?(english?'Saving…':'กำลังบันทึก…'):loading?(english?'Loading…':'กำลังโหลด…'):''
 byId('who').hidden=!group.length
 byId('who').querySelector('summary').textContent=english?'Who reacted ('+group.length+')':'ดูว่าใครกดอะไร ('+group.length+')'
 const container=byId('people')
 container.replaceChildren()
 totals.forEach((n,i)=>{
  if(!n)return
  const row=document.createElement('p'),count=document.createElement('b')
  count.textContent=icons[i]+' '+n
  const names=group.filter(p=>p.emoji===i).map(p=>(p.nickname||(english?'Anonymous':'ไม่ระบุชื่อ'))+(p.mine?(english?' (you)':' (คุณ)'):''))
  row.append(count,names.join(' · '));container.append(row)
 })
}
loadTotals()
setInterval(()=>{
 if(!document.hidden&&!busy){
  if(reader.open&&shared(selectedNote.id))syncPeople(selectedNote.id)
  else if(!composer.open&&mode==='wall')loadTotals()
 }
},10000)
const sketch=byId('sketch')
function penMode(on){
 sketch.classList.toggle('active',on);byId('pen').setAttribute('aria-pressed',String(on))
}
byId('pen').onclick=()=>{setPlacement(false);penMode(!sketch.classList.contains('active'));if(sketch.classList.contains('active'))sketch.scrollIntoView({block:'nearest'})}
byId('tap-place').addEventListener('click',()=>penMode(false))
let stroke
function trace(e){
 const r=sketch.getBoundingClientRect()
 if(stroke.points.length<600)stroke.points.push([Math.max(0,Math.min(1080,Math.round((e.clientX-r.left)*1080/r.width))),Math.max(0,Math.min(900,Math.round((e.clientY-r.top)*900/r.height)))])
 inkSketch(sketch,postcard)
}
sketch.onpointerdown=e=>{
 postcard.paths??=[]
 if(postcard.paths.length>=80||stroke)return
 rememberDecoration();sketch.setPointerCapture(e.pointerId)
 stroke={points:[],color:byId('pen-color').value}
 postcard.paths.push(stroke);trace(e)
}
sketch.onpointermove=e=>{if(stroke&&sketch.hasPointerCapture(e.pointerId))trace(e)}
sketch.onlostpointercapture=()=>{stroke=null;saveDraft()}
byId('erase').onclick=()=>{rememberDecoration();postcard.paths=[];inkSketch(sketch,postcard)}
let previousStyle,choice,identityKnown=false
try{identityKnown=localStorage.getItem('mailroom-nick')!==null}catch{}
function identify(emoji){
 choice=emoji;byId('identity').hidden=false;nickname.focus()
}
function confirmIdentity(anonymous){
 if(anonymous)nickname.value=''
 confirmedName=nickname.value.trim();identityKnown=true;byId('identity').hidden=true
 try{
  if(byId('remember-name').checked)localStorage.setItem('mailroom-nick',nickname.value.trim())
  else localStorage.removeItem('mailroom-nick')
 }catch{}
 if(choice!==undefined)syncPeople(selectedNote.id,choice)
}
byId('confirm-name').onclick=()=>confirmIdentity(false)
byId('anonymous').onclick=()=>confirmIdentity(true)
byId('cancel-name').onclick=()=>{nickname.value=confirmedName;byId('identity').hidden=true}
byId('change-name').onclick=()=>identify(people.get(selectedNote.id)?.find(p=>p.mine)?.emoji)
let confirmedName=nickname.value
byId('report').onclick=async()=>{
 if(!confirm(L('แจ้งให้ผู้ดูแลตรวจการ์ดใบนี้?','Report this card for review?')))return
 const id=selectedNote.id
 try{
  const res=await fetch('/api/report?card='+encodeURIComponent(id),{method:'POST'})
  if(!res.ok)throw Error()
  if(selectedNote.id===id)byId('report').textContent=L('แจ้งแล้ว','Reported')
 }catch{byId('report').textContent=L('ลองแจ้งอีกครั้ง','Retry report')}
}
function browse(step){
 const i=visibleRows.findIndex(n=>n.id===selectedNote.id)
 if(i>=0&&visibleRows[i+step])openNote(visibleRows[i+step])
}
byId('back-note').onclick=()=>browse(-1)
byId('next-note').onclick=()=>browse(1)
reader.addEventListener('keydown',e=>{
 if(e.target.closest('input,textarea,select'))return
 if(e.key==='ArrowLeft')browse(-1)
 if(e.key==='ArrowRight')browse(1)
})
let swipe
const surface=byId('read-postcard')
surface.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0]:null}
surface.ontouchend=e=>{
 if(!swipe)return
 const end=e.changedTouches[0],dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)browse(dx>0?-1:1)
 swipe=null
}
byId('dense').onclick=e=>{
 const compact=list.classList.toggle('compact')
 e.currentTarget.setAttribute('aria-pressed',String(compact));setMode('wall')
}
byId('reuse').onclick=()=>{
 if(!previousStyle)return
 if((form.elements.to.value||form.elements.body.value||draftStickers.length||postcard.paths?.length||postcard.signature.length)&&!confirm(L('แทนที่ร่างปัจจุบันด้วยแบบเดิม?','Replace your current draft with the previous design?')))return
 form.reset();updatePresetLabel();form.elements.from.value=previousStyle.sender;form.elements.kind.value=previousStyle.kind
 undoStack=[];redoStack=[];openComposer();restore(previousStyle);form.elements.to.focus()
}
byId('edit-again').onclick=()=>byId('proof').close()
byId('enclose').onclick=()=>{byId('proof').close();dispatch.showModal();chime('paper')}
byId('direct').onclick=()=>{byId('proof').close();dispatch.showModal();sendCard(false)}
const sets=[
 ['berry','bow','bell','cane','holly','red','cream',false],
 ['ivory','snowflake','snowman','sparkles','frost','pine','smooth',false],
 ['post','tape','letter','hitap','none','red','linen',false],
 ['pear','sparkles','ribbon','star','gold','gold','linen',true],
 ['bread','bear','rabbit','gift','holly','red','smooth',false],
 ['navy','moon','star','sparkles','gold','gold','grain',true],
]
function updatePresetLabel(){
 const random=byId('preset').value===''
 byId('curate').textContent='✦ '+(language()==='th'?(random?'สุ่มตกแต่ง':'ใช้ชุดนี้'):(random?'Surprise me':'Apply style'))
}
byId('preset').addEventListener('change',updatePresetLabel)
byId('curate').onclick=()=>{
 rememberDecoration()
 const [color,a,b,c,border,sealColor,texture,foil]=sets[byId('preset').value||Math.floor(Math.random()*sets.length)]
 draftColor=color
 draftStickers=[a,b,c].map((key,i)=>({...placeDefaultStamp(key,i),x:[.14,.82,.8][i],y:[.67,.31,.72][i],size:['hitap','ribbon','tape'].includes(key)?.22:.125}))
 selectedStamp=-1;Object.assign(postcard,{seal:sealChoice,border,sealColor,texture,foil,paper:'theme'})
 syncOptions();updatePreview();drawLayout();renderRecommended()
}
const draftKey=storageKey+'-draft'
let draftTimer
function saveDraft(){
 if(!composer.open)return
 try{
  const draft=readDraft()
  if(!draft.to&&!draft.from&&!draft.body&&!draft.layout.length&&!postcard.paths?.length&&!postcard.signature.length&&draftColor==='ivory'&&postcard.seal==='none'&&!postcard.face&&!postcard.texture&&!postcard.foil)localStorage.removeItem(draftKey)
  else localStorage.setItem(draftKey,JSON.stringify(draft))
 }catch{byId('send-status').textContent=L('บันทึกร่างไม่ได้ โปรดเก็บสำเนาก่อนออก','Draft storage unavailable. Keep a copy before closing.')}
}
function scheduleDraft(){
 clearTimeout(draftTimer);draftTimer=setTimeout(saveDraft,150)
}
for(const event of ['input','change','click','pointerup','keyup'])form.addEventListener(event,scheduleDraft)
window.addEventListener('pagehide',saveDraft)
composer.addEventListener('cancel',saveDraft)
composer.querySelector('.close').addEventListener('click',saveDraft,true)
try{
 const d=JSON.parse(localStorage.getItem(draftKey))
 if(d&&Object.hasOwn(themes,d.color)&&Array.isArray(d.layout)&&d.layout.length<=maxStickers&&d.layout.every(m=>Object.hasOwn(stickers,m.key))&&Array.isArray(d.postcard?.signature)){
  for(const key of ['to','from','body','kind'])form.elements[key].value=d[key]||''
  draftColor=d.color;draftStickers=d.layout;postcard=d.postcard
  if(postcard.seal!=='none')sealChoice=postcard.seal
  syncOptions();renderRecommended();inkSketch(sketch,postcard)
  if(postcard.signature.length){pad.hidden=false;drawInk(pad,postcard);byId('clear-signature').disabled=false;byId('sign-card').setAttribute('aria-expanded','true')}
 }
}catch{}

const sky=byId('santa-view'),screenShow=byId('screen-show'),tvCard=byId('screen-card')
let scheduled=[],screenTimer,displayQueue=[],skyExpanded=false
async function reviewState(){
 try{
  const res=await fetch('/api/screen')
  if(!res.ok)throw Error()
  const data=await res.json()
  if(isDemo){
   const samples=demoNotes.filter(n=>!data.hidden.includes(n.id))
   const next=[...rows.filter(n=>!/^demo-/.test(n.id)),...samples]
   if(next.length!==rows.length||next.some((n,i)=>n.id!==rows[i]?.id)){
    rows=next;recentDeliveries=recentDeliveries.filter(n=>!data.hidden.includes(n.id))
    renderRecent();render()
    if(reader.open&&data.hidden.includes(selectedNote.id))reader.close()
   }
  }
  scheduled=rows.filter(n=>data.screen.includes(n.id))
  if(isDemo&&!scheduled.length)scheduled=rows.filter(n=>/^demo-/.test(n.id))
  return true
 }catch{scheduled=[];return false}
}
function expand(active){
 skyExpanded=active
 sky.classList.toggle('expanded',active)
 document.body.classList.toggle('lock-sky',active)
 byId('fullscreen').textContent=active?L('ย่อจอ','Exit full screen'):L('เต็มจอ','Full screen')
 if(active)sky.requestFullscreen?.().catch(()=>{})
 else if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
}
function stopScreen(){
 clearInterval(screenTimer);screenShow.hidden=true;tvCard.replaceChildren()
 sky.classList.remove('presenting');stream.inert=false;expand(false);updateDeliveryMotion()
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&skyExpanded)stopScreen()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&skyExpanded&&!reader.open)stopScreen()})
byId('leave-tv').onclick=stopScreen
async function rotateScreen(){
 if(!isDemo&&!ready)await load()
 const ok=await reviewState()
 if(screenShow.hidden)return
 const allIDs=scheduled.map(n=>n.id)
 displayQueue=displayQueue.filter(id=>allIDs.includes(id))
 if(!displayQueue.length){
  displayQueue=allIDs
  for(let i=displayQueue.length-1;i>0;i--){
   const k=Math.floor(Math.random()*(i+1))
   ;[displayQueue[k],displayQueue[i]]=[displayQueue[i],displayQueue[k]]
  }
 }
 const next=displayQueue.shift()
 const note=scheduled.find(n=>n.id===next)
 tvCard.hidden=!note
 byId('screen-status').textContent=note?'':ok?L('รอการ์ดที่ผู้ดูแลเลือก','Waiting for selected cards'):L('กำลังเชื่อมต่อใหม่','Reconnecting…')
 if(!note)return
 renderPostcard(tvCard,asPostcard(display(note)))
 tvCard.style.transform='none'
 tvCard.style.transform='scale('+Math.min(1,window.innerHeight*.83/Math.max(1,tvCard.scrollHeight))+')'
 if(!motionPreference.matches)tvCard.animate?.([{opacity:0},{opacity:1}],{duration:650})
}
byId('tv').onclick=()=>{
 if(!skyExpanded)expand(true)
 displayQueue=[]
 sky.classList.add('presenting');screenShow.hidden=false;stream.inert=true;updateDeliveryMotion()
 rotateScreen();screenTimer=setInterval(rotateScreen,14000)
}
byId('fullscreen').onclick=()=>expand(!skyExpanded)
byId('shuffle').onclick=()=>renderSanta(visibleRows)
byId('pace').onchange=()=>showDeliveries()
reviewState()
setInterval(()=>{if(!document.hidden){if(isDemo&&screenShow.hidden)reviewState();else if(!isDemo)load()}},60000)

setMode(queryParams.get('view')==='santa'?'santa':'wall',{sync:false})
if(mode==='santa'&&location.hash==='#santa-view')window.requestAnimationFrame(()=>byId('santa-view').scrollIntoView({block:'start'}))
load()
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(isDemo)reviewState();else load()}})
