import {language,t} from './language.js'
import {cardKinds,cardMarks,cardPalette,linesOf,placeSticker} from './card-design.js'

export const themes={
 "ivory": {
  "name": "โบสถ์กลางหิมะ",
  "band": 420,
  "asset": "/scene-0.webp",
  "paper": "#fbf1df",
  "ink": "#283d36",
  "rule": "#bc945e",
  "border": "frost",
  "sealColor": "red"
 },
 "berry": {
  "name": "ดอกคริสต์มาส",
  "band": 325,
  "asset": "/scene-1.webp",
  "paper": "#fae5d9",
  "ink": "#702936",
  "rule": "#bc945e",
  "border": "holly",
  "sealColor": "gold"
 },
 "train": {
  "name": "ด่วนขั้วโลก",
  "band": 460,
  "asset": "/scene-2.webp",
  "paper": "#e0e9dc",
  "ink": "#163e35",
  "rule": "#bc945e",
  "border": "gold",
  "sealColor": "pine"
 },
 "navy": {
  "name": "คืนดาวทอง",
  "band": 465,
  "asset": "/scene-3.webp",
  "paper": "#182945",
  "ink": "#f6e6bd",
  "rule": "#bc945e",
  "border": "gold",
  "sealColor": "red"
 },
 "bread": {
  "name": "บ้านขนมปัง",
  "band": 385,
  "asset": "/scene-4.webp",
  "paper": "#ffe7c8",
  "ink": "#743727",
  "rule": "#bc945e",
  "border": "holly",
  "sealColor": "gold"
 },
 "pear": {
  "name": "ลูกแพร์ทอง",
  "band": 340,
  "asset": "/scene-5.webp",
  "paper": "#fff6dd",
  "ink": "#65431a",
  "rule": "#bc945e",
  "border": "gold",
  "sealColor": "pine"
 },
 "fire": {
  "name": "เตาผิงอุ่นใจ",
  "band": 456,
  "asset": "/scene-6.webp",
  "paper": "#f6dfc9",
  "ink": "#5e2c1c",
  "rule": "#bc945e",
  "border": "none",
  "sealColor": "red"
 },
 "santa": {
  "name": "ซานต้ามาแล้ว",
  "band": 435,
  "asset": "/scene-7.webp",
  "paper": "#fff1e1",
  "ink": "#862035",
  "rule": "#bc945e",
  "border": "holly",
  "sealColor": "gold"
 },
 "skate": {
  "name": "ลานสเกต",
  "band": 375,
  "asset": "/scene-8.webp",
  "paper": "#fbe4e9",
  "ink": "#6b3646",
  "rule": "#bc945e",
  "border": "frost",
  "sealColor": "pine"
 },
 "pine": {
  "name": "ทหารของเล่น",
  "band": 475,
  "asset": "/scene-9.webp",
  "paper": "#dce6d3",
  "ink": "#264b3e",
  "rule": "#bc945e",
  "border": "gold",
  "sealColor": "red"
 },
 "polar": {
  "name": "แสงเหนือ",
  "band": 452,
  "asset": "/scene-10.webp",
  "paper": "#def2f1",
  "ink": "#16485a",
  "rule": "#bc945e",
  "border": "frost",
  "sealColor": "gold"
 },
 "post": {
  "name": "จดหมายลอนดอน",
  "band": 413,
  "asset": "/scene-11.webp",
  "paper": "#faf1dd",
  "ink": "#5e1d31",
  "rule": "#bc945e",
  "border": "none",
  "sealColor": "pine"
 }
}
export const borders={frost:'เกล็ดน้ำแข็ง',holly:'กิ่งฮอลลี่',gold:'เส้นทอง',none:'ไม่มีขอบ'}
export const paperStyles={theme:['ตามแบบการ์ด'],cream:['ครีม','#fbf1df','#383629','#a68962'],rose:['ชมพูอมแดง','#f6dce0','#682b3d','#a96677'],green:['เขียวเสจ','#dce6d3','#264b3e','#628372'],night:['น้ำเงินหมึก','#182945','#f6e6bd','#bc9b59']}
export const seals={none:'ไม่ประทับตรา',star:'ดาว',snow:'เกล็ดหิมะ',initial:'อักษรผู้ส่ง'}
export const waxColors={red:['แดงครั่ง','#913a43'],pine:['เขียวสน','#3b6355'],gold:['ทองเก่า','#956a2f']}
export const inks={pine:['เขียวสน','#254b41'],red:['แดงไวน์','#833b49'],blue:['น้ำเงินเข้ม','#233e68']}
export const windows=[
 {x:435/1080,y:258/420,rx:7,ry:6,label:'บ้านริมป่า'},
 {x:514/1080,y:252/420,rx:7,ry:8,label:'บ้านกลางหมู่บ้าน'},
 {x:760/1080,y:267/420,rx:6,ry:5,label:'บ้านบนเนิน'},
 {x:432/1080,y:111/420,rx:7,ry:10,label:'หน้าต่างโบสถ์'},
]
const nightWindows=[
 {x:.197,y:.633,rx:6,ry:9,label:'บ้านริมป่า'},
 {x:.338,y:.62,rx:6,ry:11,label:'หน้าต่างโบสถ์'},
 {x:.585,y:.59,rx:7,ry:8,label:'บ้านบนเนิน'},
 {x:.81,y:.61,rx:7,ry:8,label:'บ้านปลายทาง'},
]
export function sceneWindows(color){
 if(color==="bread")return nightWindows
 return color==='ivory'||!Object.hasOwn(themes,color)?windows:[]
}
export const freshPostcard=()=>({border:'frost',paper:'theme',seal:'none',sealColor:'red',lights:5,signatureInk:'pine',signature:[]})

const stampSlots=[[.105,.28],[.895,.29],[.13,.74],[.38,.67],[.33,.25],[.67,.25],[.5,.39],[.76,.62],[.22,.45],[.57,.75],[.42,.28],[.83,.4]]

export function placeDefaultStamp(key,index){
 const [x,y]=stampSlots[index]
 return {key,x,y,size:.147,angle:index%2?9:-9}
}

export function asPostcard(note){
 if(note.postcard)return note
 const theme=themes[note.color]||themes.ivory
 const seal={star:'star',snow:'snow',heart:'initial',fir:'star'}[note.seal]||'none'
 return {
  ...note,
  layout:note.layout||cardMarks(note).map(placeDefaultStamp),
  postcard:{...freshPostcard(),border:theme.border,seal,sealColor:theme.sealColor},
 }
}

function postcardTheme(note){
 const theme=Object.hasOwn(themes,note.color)?themes[note.color]:themes.ivory
 const selected=paperStyles[note.postcard.paper]
 if(selected&&selected.length>1){
  const [,paper,ink,rule]=selected
  return {...theme,paper,ink,rule}
 }
 if(!note.color||Object.hasOwn(themes,note.color))return theme
 const {paper,ink,line:rule}=cardPalette(note)
 return {...theme,paper,ink,rule}
}

const ornamentURL=key=>'/ornament-'+key+'.webp'
export function ornamentImage(key){
 const image=new Image()
 image.src=ornamentURL(key)
 image.alt=''
 image.draggable=false
 return image
}

export function placeOrnament(node,mark){
 placeSticker(node,mark)
 const fraction=mark.zone==='paper'?1-mark.y:mark.y
 const offset=`var(--letter-band, 38.8889cqw) * ${fraction}`
 node.style.top=mark.zone==='paper'?`calc(${mark.y*100}% + ${offset})`:`calc(${offset})`
}
const sources=new Map()
function loadArt(url){
 if(!sources.has(url)){
  const image=new Image()
  image.src=url
  const pending=image.decode().then(()=>image).catch(error=>{sources.delete(url);throw error})
  sources.set(url,pending)
 }
 return sources.get(url)
}

function lightWindow(ctx,window,lit){
 const x=window.x*1080,y=window.y*420
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(window.rx,window.ry)
 const glow=ctx.createRadialGradient(0,0,0,0,0,lit?3.8:1.38)
 if(lit){
  glow.addColorStop(0,'#fff1c1e8')
  glow.addColorStop(.28,'#ffc56c93')
  glow.addColorStop(1,'#ff9a5100')
 }else{
  glow.addColorStop(0,'#283337ee')
  glow.addColorStop(.61,'#283337cb')
  glow.addColorStop(1,'#28333700')
 }
 ctx.fillStyle=glow
 ctx.fillRect(-4,-4,8,8)
 ctx.restore()
}

async function drawScene(canvas,note){
 const theme=postcardTheme(note)
 const image=await loadArt(theme.asset)
 const ctx=canvas.getContext('2d')
 ctx.setTransform(canvas.width/1080,0,0,canvas.height/420,0,0)
 ctx.clearRect(0,0,1080,420)
 const crop=Math.min(image.height,image.width*(theme.band||420)/1080)
 const cropWidth=crop*1080/(theme.band||420)
 ctx.drawImage(image,(image.width-cropWidth)/2,(image.height-crop)*.5,cropWidth,crop,0,0,1080,420)
 for(const [i,window] of sceneWindows(note.color).entries())lightWindow(ctx,window,note.postcard.lights&(1<<i))
}

function drawOrnament(ctx,image,mark,artHeight,paperHeight){
 const y=mark.zone==='paper'?artHeight+mark.y*paperHeight:mark.y*artHeight
 const w=mark.size*1080,h=w*image.height/image.width
 ctx.save();ctx.translate(mark.x*1080,y);ctx.rotate(mark.angle*Math.PI/180)
 ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore()
}

const renderVersions=new WeakMap()
export function paintScene(canvas,note){
 const key=note.color+':'+note.postcard.lights
 if(renderVersions.get(canvas)===key)return
 renderVersions.set(canvas,key)
 drawScene(canvas,note).catch(()=>{if(renderVersions.get(canvas)===key)renderVersions.delete(canvas)})
}

export function drawInk(canvas,postcard){
 const ctx=canvas.getContext('2d')
 const {width,height}=canvas
 ctx.clearRect(0,0,width,height)
 ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round'
 ctx.strokeStyle=ctx.fillStyle=inks[postcard.signatureInk][1]
 for(const stroke of postcard.signature){
  const [[x,y]]=stroke
  ctx.beginPath();ctx.arc(x*width/1000,y*height/1000,2,0,2*Math.PI);ctx.fill()
  ctx.beginPath()
  stroke.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*width/1000,y*height/1000))
  ctx.stroke()
 }
}

const graphemes=new Intl.Segmenter('th',{granularity:'grapheme'})
const sealSize=192
const reliefColors={
 red:{shadow:'#260508d9',highlight:'#ffbca582',impression:'#560d1d9e'},
 pine:{shadow:'#091a13e0',highlight:'#c6dfb88a',impression:'#233b29a1'},
 gold:{shadow:'#3b210ce6',highlight:'#fff0b3a8',impression:'#725026a6'},
}

function sealInitial(note){
 if(note.postcard.seal!=='initial')return ''
 return graphemes.segment(note.from||'').containing(0)?.segment.toUpperCase()||''
}

function sealMark(ctx,shape,initial){
 if(initial){
  ctx.font='700 53px Thai, serif'
  ctx.textAlign='center';ctx.textBaseline='alphabetic'
  const glyph=ctx.measureText(initial)
  const y=(glyph.actualBoundingBoxAscent-glyph.actualBoundingBoxDescent)/2
  ctx.fillText(initial,0,y,65)
 }else if(shape==='snow'){
  ctx.lineWidth=4.2;ctx.lineCap='round';ctx.lineJoin='round'
  for(let i=0;i<6;i++){
   ctx.save();ctx.rotate(i*Math.PI/3)
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-30)
   ctx.moveTo(-8,-21);ctx.lineTo(0,-13);ctx.lineTo(8,-21)
   ctx.stroke();ctx.restore()
  }
 }else{
  ctx.beginPath()
  for(let point=0;point<16;point++){
   const angle=point*Math.PI/8-Math.PI/2
   const radius=point%2?10:point%4?21:30
   ctx.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius)
  }
  ctx.closePath();ctx.fill()
 }
}

function paintWax(ctx,art,note,x,y,size){
 const {seal,sealColor}=note.postcard
 const tones=reliefColors[sealColor]
 const initial=sealInitial(note)
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(size/sealSize,size/sealSize)
 ctx.shadowColor='#24140e65';ctx.shadowBlur=2.8;ctx.shadowOffsetY=2.6
 ctx.drawImage(art,0,0,sealSize,sealSize)
 ctx.shadowColor='transparent'
 const depth=[
  {shift:-1.5,color:tones.shadow},
  {shift:2,color:tones.highlight},
  {shift:0,color:tones.impression},
 ]
 for(const {shift,color} of depth){
  ctx.save()
  ctx.translate(96+shift,96+shift)
  ctx.scale(1.18,1.18)
  ctx.fillStyle=ctx.strokeStyle=color
  sealMark(ctx,seal,initial)
  ctx.restore()
 }
 ctx.restore()
}

async function loadWax(note){
 if(note.postcard.seal==='none')return null
 const [art]=await Promise.all([
  loadArt('/wax-'+note.postcard.sealColor+'.webp'),
  sealInitial(note)?document.fonts.load('700 53px Thai'):null,
 ])
 return art
}

export function inkSketch(canvas,postcard){
 const ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.lineWidth=5;ctx.lineCap=ctx.lineJoin='round'
 for(const {color,points} of postcard.paths||[]){
  ctx.strokeStyle=color;ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.stroke()
 }
}
export function stylePostcard(node,note){
 const theme=postcardTheme(note)
 node.style.setProperty('--letter-paper',theme.paper)
 node.style.setProperty('--letter-ink',theme.ink)
 node.style.setProperty('--letter-rule',theme.rule)
 node.dataset.face=note.postcard.face||'print'
 node.dataset.texture=note.postcard.texture||'grain'
 node.dataset.foil=!!note.postcard.foil
 node.dataset.border=note.postcard.border
 node.dataset.design=note.color||'ivory'
 node.style.setProperty('--letter-band',((theme.band||420)/1080)*100+'cqw')
 node.style.setProperty('--letter-aspect','1080/'+(theme.band||420))
 node.style.setProperty('--letter-scene',`url('${theme.asset}')`)
 node.dataset.dark=String(theme.paper===themes.navy.paper)
}

const waxVersions=new WeakMap()
export function showSeal(node,note){
 const {seal,sealColor}=note.postcard
 node.hidden=seal==='none'
 const initial=sealInitial(note)
 const key=seal+':'+sealColor+':'+initial+':'+language()
 if(waxVersions.get(node)===key)return
 waxVersions.set(node,key)
 node.setAttribute('role','img')
 const mark=initial?t('อักษร {initial}',{initial}):t(seal==='snow'?'เกล็ดหิมะ':'ดาว')
 if(node.id!=='seal-preview')node.setAttribute('aria-label',t('ตราครั่งสี{color} ลาย{mark}',{color:t(waxColors[sealColor][0]),mark}))
 const context=node.getContext('2d')
 context.clearRect(0,0,sealSize,sealSize)
 if(node.hidden)return
 loadWax(note).then(art=>{
  if(waxVersions.get(node)===key)paintWax(context,art,note,0,0,sealSize)
 }).catch(()=>{
  if(waxVersions.get(node)===key)waxVersions.delete(node)
 })
}

function element(tag,className,value){
 const node=document.createElement(tag)
 node.className=className
 if(value!==undefined)node.textContent=value
 return node
}

export function renderPostcard(node,note,{compact=false}={}){
 stylePostcard(node,note)
 const art=element('span','postcard-art')
 const scene=element('canvas','')
 scene.width=compact?432:1080;scene.height=compact?168:420
 scene.setAttribute('aria-hidden','true')
 const marks=element('span','sticker-layer')
 for(const mark of note.layout||[]){
  const image=ornamentImage(mark.key);image.className='placed-sticker';placeOrnament(image,mark);marks.append(image)
 }
 art.append(scene);paintScene(scene,note)
 const paper=element('span','postcard-paper')
 const title=element('span','read-postcard-to',t('ถึง {name}',{name:note.to}))
 const message=element('span','read-postcard-message',note.body)
 const row=element('span','postcard-from-row')
 const sign=element('span','')
 sign.append(element('span','read-postcard-from',t('จาก {name}',{name:note.from||t('เพื่อนคนหนึ่ง')})))
 if(note.postcard.signature.length){
  const ink=element('canvas','signature-pad')
  ink.width=600;ink.height=126;ink.setAttribute('aria-label',t('ลายเซ็นผู้ส่ง'))
  drawInk(ink,note.postcard);sign.append(ink)
 }
 const wax=element('canvas','postcard-seal')
 wax.width=sealSize;wax.height=sealSize;showSeal(wax,note)
 row.append(sign,wax);paper.append(title,message,row)
 node.replaceChildren(art,paper,marks)
 if(note.postcard.paths?.length){
  const sketch=element('canvas','drawing')
  sketch.width=1080;sketch.height=900;inkSketch(sketch,note.postcard);node.append(sketch)
 }
}

function cornerDimensions(border,width,corner){
 const span=width*(border==='gold'?.065:.15)
 return {span,depth:corner?span*corner.height/corner.width:0}
}

function borderRule(ctx,border,width,height,corner){
 if(border==='none')return
 const rules={frost:['#a8c4d3','#f5f7f9'],holly:['#6b7761','#9e3e45'],gold:['#bf9a5b','#edc983']}
 const [outer,inner]=rules[border]
 ctx.strokeStyle=outer;ctx.lineWidth=5;ctx.strokeRect(15,15,width-30,height-30)
 ctx.strokeStyle=inner;ctx.lineWidth=1.5;ctx.strokeRect(23,23,width-46,height-46)
 const {span,depth}=cornerDimensions(border,width,corner)
 ctx.drawImage(corner,23,23,span,depth)
 ctx.save();ctx.translate(width-23,height-23);ctx.rotate(Math.PI);ctx.drawImage(corner,0,0,span,depth);ctx.restore()
}

export async function downloadPostcard(note){
 const theme=postcardTheme(note),width=1080,artHeight=theme.band||420
 const berry=note.color==='berry',navy=note.color==='navy'
 const padding=navy?128:berry?100:76
 const bodyWidth=width-padding*2
 const to=t('ถึง {name}',{name:note.to}),from=t('จาก {name}',{name:note.from||t('เพื่อนคนหนึ่ง')})
 const kind=t(cardKinds[note.kind]), inEnglish=language()==='en'
 const face={hand:'Mali',book:'Georgia, "Holiday Thai", Thai'}[note.postcard.face]||'Thai'
 const titleFace=face!=='Thai'?face:inEnglish?'Georgia, Thai, serif':'Holiday Thai, Thai, serif'
 const canvas=document.createElement('canvas'),art=document.createElement('canvas'),signature=document.createElement('canvas')
 canvas.width=width;art.width=width;art.height=artHeight;signature.width=600;signature.height=126
 const marks=note.layout||[]
 const cornerKeys={frost:'snowflake',holly:'berries',gold:'sparkles'}
 const [corner,images,wax,accent]=await Promise.all([
  cornerKeys[note.postcard.border]?loadArt(ornamentURL(cornerKeys[note.postcard.border])):null,
  Promise.all(marks.map(mark=>loadArt(ornamentURL(mark.key)))),loadWax(note),
  berry?loadArt(ornamentURL('berries')):null,
  document.fonts.load('400 36px '+face),document.fonts.load('700 52px Thai'),
  inEnglish?null:document.fonts.load('700 52px Holiday Thai'),drawScene(art,note),
 ])
 const ctx=canvas.getContext('2d')
 const titleFont='700 '+(berry?55:52)+'px '+titleFace
 ctx.font=titleFont;const title=linesOf(ctx,to,bodyWidth)
 ctx.font='400 36px '+face;const body=linesOf(ctx,note.body,bodyWidth)
 ctx.font='400 32px '+face;const sender=linesOf(ctx,from,bodyWidth-238)
 const footerHeight=69+Math.max(1,sender.length)*47+(note.postcard.signature.length?100:wax?65:0)
 const {depth}=cornerDimensions(note.postcard.border,width,corner)
 const paperHeight=77+title.length*63+Math.max(3,body.length)*55+Math.max(footerHeight,Math.ceil(depth)+35)
 canvas.height=artHeight+paperHeight
 ctx.drawImage(art,0,0)
 ctx.fillStyle=theme.paper;ctx.fillRect(0,artHeight,width,paperHeight)
 if(accent){
  ctx.save();ctx.globalAlpha=.22;ctx.drawImage(accent,width-204,artHeight+paperHeight-164,163,133);ctx.restore()
 }
 if(note.postcard.texture==='linen'){
  ctx.fillStyle='#87603916'
  for(let x=0;x<1080;x+=10)ctx.fillRect(x,artHeight,2,paperHeight)
  for(let y=artHeight;y<canvas.height;y+=8)ctx.fillRect(0,y,1080,2)
 }else if(note.postcard.texture!=='smooth'){
  ctx.save();ctx.globalAlpha=.11
  ctx.fillStyle=ctx.createPattern(await loadArt('/card-grain.webp'),'repeat')
  ctx.fillRect(0,artHeight,width,paperHeight);ctx.restore()
 }
 if(['post','train'].includes(note.color)){
  for(let x=0;x<1080;x+=30){ctx.fillStyle=x%60?'#953340':'#2a4968';ctx.fillRect(x,artHeight-8,18,12)}
 }
 const foil=ctx.createLinearGradient(0,0,1080,0)
 ;['#86551c','#d9a847','#88551b','#cd9734','#85531a'].forEach((c,i)=>foil.addColorStop(i/4,c))
 ctx.fillStyle=note.postcard.foil?foil:theme.ink;ctx.textBaseline='top'
 const centered=navy||['skate','pear'].includes(note.color)
 ctx.font=titleFont;ctx.textAlign=centered?'center':'left'
 title.forEach((line,i)=>ctx.fillText(line,centered?width/2:padding,artHeight+57+i*63))
 ctx.textAlign='left';ctx.fillStyle=theme.ink
 let base=artHeight+77+title.length*63
 if(berry||navy){
  ctx.fillStyle=theme.rule;ctx.fillRect(navy?width/2-32:padding,base-13,64,3);ctx.fillStyle=theme.ink
 }
 ctx.font='400 36px '+face
 for(let i=0;i<Math.max(3,body.length);i++){
  ctx.fillText(body[i]||'',padding,base)
  if(!berry){ctx.fillStyle=theme.rule+'67';ctx.fillRect(padding,base+46,bodyWidth,1);ctx.fillStyle=theme.ink}
  base+=55
 }
 base+=28
 ctx.font='400 32px '+face;sender.forEach((line,i)=>ctx.fillText(line,padding,base+i*47))
 if(note.postcard.signature.length){
  drawInk(signature,note.postcard)
  ctx.drawImage(signature,padding,base+sender.length*47,420,88)
 }
 if(wax){
  const size=126
  paintWax(ctx,wax,note,width-padding-size-(note.postcard.border==='none'?0:90),base-34,size)
 }
 if(note.postcard.paths?.length){
  const sketch=document.createElement('canvas')
  sketch.width=1080;sketch.height=900;inkSketch(sketch,note.postcard)
  ctx.drawImage(sketch,0,0,width,canvas.height)
 }
 images.forEach((image,i)=>drawOrnament(ctx,image,marks[i],artHeight,paperHeight))
 borderRule(ctx,note.postcard.border,width,canvas.height,corner)
 const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94))
 if(!file)throw new Error('JPEG export failed')
 const url=URL.createObjectURL(file),link=document.createElement('a')
 link.href=url;link.download='HITAP-'+kind+'-'+note.to.replace(/[<>:"/\\|?*]/g,'_')+'.jpg'
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
