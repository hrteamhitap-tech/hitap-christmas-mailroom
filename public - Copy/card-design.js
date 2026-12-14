export const palettes={
 ivory:{name:'แดงกำมะหยี่',cover:'#80232f',paper:'#fff0d4',ink:'#26372e',line:'#a78353'},
 pine:{name:'กิ่งสนบนครีม',cover:'#285449',paper:'#dcebdc',ink:'#173c2b',line:'#668e72'},
 berry:{name:'แดงเบอร์รี',paper:'#f7d5db',ink:'#601e35',line:'#b86d80'},
 navy:{name:'คืนดาวทอง',cover:'#233856',paper:'#e0ebf9',ink:'#253956',line:'#839bbb'},
 gold:{name:'ทองอุ่น',paper:'#ffeab5',ink:'#523712',line:'#b69045'},
 lilac:{name:'ม่วงพลัม',paper:'#ebdff4',ink:'#4b315e',line:'#a285b2'},
 mint:{name:'มิ้นต์',paper:'#d8f0ea',ink:'#1a4943',line:'#639991'},
 peach:{name:'พีช',paper:'#f9e0cc',ink:'#562d24',line:'#b88466'},
}
for(const color of ["ivory", "berry", "train", "navy", "bread", "pear", "fire", "santa", "skate", "pine", "polar", "post"])palettes[color]??=palettes.ivory
export const stickers={
 tree:['🎄','ต้นคริสต์มาส'],santa:['🎅','ซานต้า'],deer:['🦌','กวางเรนเดียร์'],
 snowflake:['❄️','เกล็ดหิมะ'],snowman:['☃️','ตุ๊กตาหิมะ'],gift:['🎁','ของขวัญ'],
 bow:['🎀','โบ'],bell:['🔔','กระดิ่ง'],star:['⭐','ดาว'],sparkles:['✨','ประกาย'],
 candle:['🕯️','เทียน'],cookie:['🍪','คุกกี้'],chocolate:['🍫','ช็อกโกแลต'],
 cup:['☕','เครื่องดื่มอุ่น'],scarf:['🧣','ผ้าพันคอ'],gloves:['🧤','ถุงมือ'],
 sled:['🛷','เลื่อนหิมะ'],ice:['⛸️','รองเท้าสเกต'],moon:['🌙','พระจันทร์'],
 cone:['🌲','ต้นสน'],berries:['🍒','ผลไม้แดง'],heart:['❤️','หัวใจ'],
 letter:['💌','จดหมาย'],bear:['🧸','ตุ๊กตาหมี'],house:['🏠','บ้าน'],
}
Object.assign(stickers,{"bird": ["", "นกแดง"], "cane": ["", "ลูกกวาด"], "soldier": ["", "ทหารของเล่น"], "ginger": ["", "บ้านขนมปัง"], "stocking": ["", "ถุงเท้า"], "mailbox": ["", "ตู้ไปรษณีย์"], "horse": ["", "ม้าโยก"], "bottle": ["", "แชมเปญ"], "trumpet": ["", "แตรทอง"], "wreath": ["", "พวงสน"], "fox": ["", "สุนัขจิ้งจอก"], "rabbit": ["", "กระต่าย"], "car": ["", "รถคริสต์มาส"], "lantern": ["", "โคมไฟ"], "flower": ["", "ดอกคริสต์มาส"], "tape": ["", "เทปลายขนม"], "ribbon": ["", "ริบบิ้น"], "hitap": ["", "ตราไปรษณีย์"], "rubber": ["", "ตรายาง"]})
export const maxStickers=12
export const cardKinds={wish:'คำอวยพร',thanks:'คำขอบคุณ'}

export function cardPalette(note){
 return Object.hasOwn(palettes,note.color)?palettes[note.color]:palettes.ivory
}

export function cardMarks(note){
 return (Array.isArray(note.stickers)?note.stickers:[]).slice(0,maxStickers)
  .filter(key=>Object.hasOwn(stickers,key))
}

export function applyCardStyle(node,note){
 const {paper,ink,line}=cardPalette(note)
 node.style.setProperty('--card-paper',paper)
 node.style.setProperty('--card-ink',ink)
 node.style.setProperty('--card-line',line)
}

export function stickerImage(key){
 const img=new Image()
 img.src='/stamp-'+key+'.webp';img.alt=stickers[key][1]
 img.draggable=false
 return img
}

export function renderStickers(node,note){
 const marks=cardMarks(note)
 node.replaceChildren(...marks.map(stickerImage))
 node.hidden=!marks.length
}

export function coverColor(note){return cardPalette(note).cover||cardPalette(note).ink}

export function placeSticker(node,placement){
 node.style.left=placement.x*100+'%'
 node.style.top=placement.y*100+'%'
 node.style.width=placement.size*100+'%'
 node.style.transform='translate(-50%,-50%) rotate('+placement.angle+'deg)'
}

export function renderCover(node,note){
 node.style.setProperty('--cover-color',coverColor(note))
}

const segmenter=new Intl.Segmenter('th',{granularity:'word'})
const graphemes=new Intl.Segmenter('th',{granularity:'grapheme'})
export function linesOf(ctx,value,width){
 const lines=[]
 for(const paragraph of value.split(/\r?\n/)){
  let line=''
  for(const {segment} of segmenter.segment(paragraph)){
   if(ctx.measureText(line+segment).width<=width){line+=segment;continue}
   if(line.trim()){lines.push(line.trimEnd());line=''}
   if(ctx.measureText(segment.trimStart()).width<=width){line=segment.trimStart();continue}
   for(const {segment:letter} of graphemes.segment(segment)){
    if(ctx.measureText(line+letter).width>width&&line){lines.push(line);line=''}
    line+=letter
   }
  }
  lines.push(line.trimEnd())
 }
 return lines
}

export async function downloadCard(note){
 await Promise.all([document.fonts.load('400 34px Thai'),document.fonts.load('700 55px Thai'),document.fonts.load('700 52px Holiday Thai')])
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 const width=1080,padding=120,textWidth=width-padding*2
 ctx.font='700 55px Thai, sans-serif'
 const title=linesOf(ctx,'ถึง '+note.to,textWidth)
 ctx.font='400 34px Thai, sans-serif'
 const body=linesOf(ctx,note.body,textWidth)
 const sender=linesOf(ctx,'จาก '+(note.from||'เพื่อนคนหนึ่ง'),textWidth)
 const marks=cardMarks(note)
 const layout=Array.isArray(note.layout)?note.layout:[]
 canvas.width=width*(note.layout?2:1)
 canvas.height=Math.max(675,360+title.length*68+body.length*52+sender.length*50+(marks.length?75:0))
 const {paper,ink,line}=cardPalette(note)
 if(note.layout)ctx.translate(width,0)
 ctx.fillStyle=paper;ctx.fillRect(0,0,width,canvas.height)
 ctx.strokeStyle=line;ctx.lineWidth=3
 ctx.strokeRect(39,39,width-78,canvas.height-78)
 ctx.lineWidth=1;ctx.strokeRect(50,50,width-100,canvas.height-100)
 ctx.textBaseline='alphabetic'
 ctx.fillStyle=ink;ctx.font='600 28px Thai, sans-serif'
 ctx.fillText(cardKinds[note.kind]||cardKinds.wish,padding,120)
 let y=201
 ctx.font='700 55px Thai, sans-serif'
 for(const row of title){ctx.fillText(row,padding,y);y+=68}
 y+=22;ctx.font='400 34px Thai, sans-serif'
 for(const row of body){ctx.fillText(row,padding,y);y+=52}
 y+=18;ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(padding,y);ctx.lineTo(width-padding,y);ctx.stroke()
 y+=55
 for(const row of sender){ctx.fillText(row,padding,y);y+=50}
 async function artwork(key){const img=stickerImage(key);await img.decode();return img}
 if(note.layout){
  ctx.setTransform(1,0,0,1,0,0)
  const height=canvas.height
  ctx.fillStyle=coverColor(note);ctx.fillRect(0,0,width,height)
  ctx.strokeStyle='#f1d9a9';ctx.lineWidth=2;ctx.strokeRect(39,39,width-78,height-78);ctx.strokeRect(50,50,width-100,height-100)
  const scene=new Image();scene.src='/winter-illustration.webp';await scene.decode()
  const sceneHeight=Math.min(height*.5,width*scene.height/scene.width)
  const imageLayer=document.createElement('canvas')
  imageLayer.width=width-100;imageLayer.height=Math.round(sceneHeight)
  const illustration=imageLayer.getContext('2d')
  const clipHeight=imageLayer.height*scene.width/imageLayer.width
  illustration.drawImage(scene,0,scene.height-clipHeight,scene.width,clipHeight,0,0,imageLayer.width,imageLayer.height)
  illustration.globalCompositeOperation='destination-in'
  const fade=illustration.createLinearGradient(0,0,0,imageLayer.height)
  fade.addColorStop(0,'transparent');fade.addColorStop(.58,'#000')
  illustration.fillStyle=fade;illustration.fillRect(0,0,imageLayer.width,imageLayer.height)
  ctx.save();ctx.globalAlpha=.78;ctx.drawImage(imageLayer,50,height-50-imageLayer.height);ctx.restore()
  ctx.fillStyle='#fff2d6';ctx.font='700 52px "Holiday Thai", Thai, sans-serif';ctx.textAlign='center'
  const coverTitle=linesOf(ctx,'ถึง '+note.to,width*.57)
  coverTitle.forEach((row,i)=>ctx.fillText(row,width/2,height*.44+(i-(coverTitle.length-1)/2)*60))
  const images=await Promise.all(layout.map(mark=>artwork(mark.key)))
  layout.forEach((mark,i)=>{
   const size=mark.size*width
   ctx.save();ctx.translate(mark.x*width,mark.y*height);ctx.rotate(mark.angle*Math.PI/180)
   ctx.drawImage(images[i],-size/2,-size/2,size,size);ctx.restore()
  })
 }else if(marks.length){
  const images=await Promise.all(marks.map(artwork))
  images.forEach((img,i)=>ctx.drawImage(img,padding+i*76,y,55,55))
 }
 const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94))
 if(!jpg)throw new Error('JPEG export failed')
 const url=URL.createObjectURL(jpg)
 const link=document.createElement('a')
 link.href=url;link.download='HITAP-คำอวยพร.jpg'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
