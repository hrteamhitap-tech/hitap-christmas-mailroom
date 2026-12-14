import {demoOnly} from './public/site-mode.js'
import {palettes,stickers,maxStickers} from './public/card-design.js'
import {borders,paperStyles,seals as sealStyles,waxColors,inks as signatureColors,windows} from './public/postcard.js'
const postcardOptions={
 border:Object.keys(borders),paper:Object.keys(paperStyles),seal:Object.keys(sealStyles),
 sealColor:Object.keys(waxColors),signatureInk:Object.keys(signatureColors),maxLights:(1<<windows.length)-1
}
const types={wish:true,thanks:true}
const designs=new Set(['fir','holly','snow','star','berry','candy','night'])
const inks=new Set(['pine','berry','night'])
const seals=new Set(['star','snow','heart','fir'])
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}
const json=(body,status=200)=>Response.json(body,{status,headers})

const sample=id=>/^demo-([0-9]|[1-9][0-9])$/.test(id)
const real=id=>/^[a-f0-9-]{36}$/.test(id)
const publicWhere="id NOT IN (SELECT id FROM review WHERE state!='visible')"
async function available(db,id){
 if(typeof id!=='string')return false
 if(demoOnly? !sample(id):!real(id))return false
 return !!await db.prepare(demoOnly?"SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM review WHERE id=? AND state!='visible')":"SELECT 1 FROM cards WHERE id=? AND "+publicWhere).bind(id).first()
}
async function limit(req,db,action,max){
 const now=Date.now(),ip=req.headers.get('CF-Connecting-IP')||'shared'
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(action+ip))
 const key=action+Array.from(new Uint8Array(hash).slice(0,12)).join('-')
 const row=await db.prepare('INSERT INTO limits(key,until_at,hits) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN until_at<? THEN 1 ELSE hits+1 END,until_at=CASE WHEN until_at<? THEN excluded.until_at ELSE until_at END RETURNING hits').bind(key,now+15000,now,now).first()
 if(Math.random()<.02)await db.prepare('DELETE FROM limits WHERE until_at<?').bind(now).run()
 return row.hits>max
}
async function admin(req,env){
 const db=env.DB
 if(!env.ADMIN_PASSWORD)return json({error:'setup'},503)
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin)return json({error:'origin'},403)
 const digest=async v=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))
 const expected=await digest(encodeURIComponent(env.ADMIN_PASSWORD)),provided=await digest(req.headers.get('X-Admin')||'')
 if(expected.reduce((a,b,i)=>a|(b^provided[i]),0)){
  if(await limit(req,db,'login',6))return json({error:'slow'},429)
  return json({error:'login'},401)
 }
 const {action,id,starts,ends,moderate,visitor,before}=await req.json()
 if(action==='list'){
  const {results:cards}=await db.prepare('SELECT seq,payload FROM cards WHERE seq<? ORDER BY seq DESC LIMIT 8').bind(before||Number.MAX_SAFE_INTEGER).all()
  return json({cards:cards.map(c=>JSON.parse(c.payload)),next:cards.length===8?cards[7].seq:null})
 }
 if(action==='dashboard'){
  const [review,flags,reactions,schedule]=await db.batch(['SELECT * FROM review','SELECT * FROM flags','SELECT card_id,emoji,nickname,visitor FROM reactions','SELECT * FROM schedule'].map(s=>db.prepare(s)))
  return json({review:review.results,flags:flags.results,reactions:reactions.results,schedule:schedule.results[0]||{},demoOnly})
 }
 if(action==='schedule'){
  if(![starts,ends].every(n=>Number.isSafeInteger(n)&&n>=0)||ends&&starts>=ends)return json({error:'date'},400)
  await db.prepare('INSERT OR REPLACE INTO schedule VALUES(1,?,?,?)').bind(starts,ends,moderate?1:0).run()
  return json({ok:true})
 }
 if(typeof id!=='string'||!(demoOnly?sample(id):real(id)))return json({error:'card'},400)
 if(action==='delete'){
  await db.batch(['DELETE FROM reactions WHERE card_id=?','DELETE FROM flags WHERE id=?','DELETE FROM cards WHERE id=?',"INSERT OR REPLACE INTO review VALUES(?,'deleted',0)"].map(sql=>db.prepare(sql).bind(id)))
 }else if(action==='reaction'){
  await db.prepare('DELETE FROM reactions WHERE card_id=? AND visitor=?').bind(id,visitor).run()
 }else if(action==='resolve'){
  await db.prepare('DELETE FROM flags WHERE id=?').bind(id).run()
 }else if(['hidden','visible','screen','unscreen'].includes(action)){
  const screen=action==='screen'
  if(['screen','unscreen'].includes(action)){
   await db.prepare("INSERT INTO review VALUES(?,'visible',?) ON CONFLICT(id) DO UPDATE SET screen=excluded.screen WHERE state='visible'").bind(id,screen?1:0).run()
  }else await db.prepare("INSERT INTO review VALUES(?,?,0) ON CONFLICT(id) DO UPDATE SET state=excluded.state,screen=0 WHERE state!='deleted'").bind(id,action).run()
 }else return json({error:'action'},400)
 return json({ok:true})
}
async function moderation(request,url,env){
 const db=env.DB
 if(url.pathname==='/api/admin')return admin(request,env)
 if(url.pathname==='/api/screen'&&request.method==='GET'){
  const {results}=await db.prepare("SELECT id,screen,state FROM review WHERE state='visible' OR id LIKE 'demo-%'").all()
  return json({screen:results.filter(x=>x.screen).map(x=>x.id),hidden:results.filter(x=>x.state!=='visible').map(x=>x.id)})
 }
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin)return json({error:'origin'},403)
 const id=url.searchParams.get('card')
 if(!await available(db,id))return json({error:'card'},404)
 if(await limit(request,db,'report',12))return json({error:'slow'},429)
 await db.prepare('INSERT INTO flags(id) VALUES(?) ON CONFLICT(id) DO UPDATE SET total=total+1').bind(id).run()
 return json({ok:true})
}

async function cardsRequest(request,url,db){
 if(request.method==='GET'){
  if(url.searchParams.has('ids')){
   const {results}=await db.prepare('SELECT id FROM cards WHERE '+publicWhere+' ORDER BY seq DESC').all()
   return json({ids:results.map(r=>r.id)})
  }
  if(url.searchParams.has('before')){
   const before=Number(url.searchParams.get('before'))
   if(!Number.isSafeInteger(before)||before<0)return json({error:'invalid_cursor'},400)
   const size=8
   const query=before?'SELECT seq,payload FROM cards WHERE '+publicWhere+' AND seq<? ORDER BY seq DESC LIMIT ?':'SELECT seq,payload FROM cards WHERE '+publicWhere+' ORDER BY seq DESC LIMIT ?'
   const values=before?[before,size+1]:[size+1]
   const {results}=await db.prepare(query).bind(...values).all()
   return json({cards:results.slice(0,size).map(row=>JSON.parse(row.payload)),next:results.length>size?results[size-1].seq:null})
  }
  const after=Number(url.searchParams.get('after')||0)
  if(!Number.isSafeInteger(after)||after<0)return json({error:'invalid_cursor'},400)
  const {results}=await db.prepare('SELECT seq,payload FROM cards WHERE '+publicWhere+' AND seq>? ORDER BY seq LIMIT 9').bind(after).all()
  return json({cards:results.slice(0,8).map(row=>JSON.parse(row.payload)),next:results.length>8?results[7].seq:null})
 }
 if(request.method!=='POST')return json({error:'method'},405)
 if(request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)return json({error:'origin'},403)
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'format'},415)
 const event=await db.prepare('SELECT * FROM schedule WHERE id=1').first()
 if(event&&(event.starts>Date.now()||event.ends&&event.ends<Date.now()))return json({error:'closed'},403)
 if(await limit(request,db,'cards',40))return json({error:'slow'},429)
 const raw=new Uint8Array(600000)
 const stream=request.body?.getReader()
 if(!stream)return json({error:'invalid'},400)
 let length=0
 while(true){
  const {done,value}=await stream.read()
  if(done)break
  if(length+value.length>raw.length){await stream.cancel();return json({error:'too_large'},413)}
  raw.set(value,length);length+=value.length
 }
 let data
 try{data=JSON.parse(new TextDecoder().decode(raw.subarray(0,length)))}catch{return json({error:'invalid'},400)}
 if(!data||typeof data.id!=='string'||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(data.id))return json({error:'invalid'},400)
 const card={id:data.id}
 for(const [field,max] of Object.entries({kind:6,design:8,ink:6,seal:6,to:40,body:400,from:35})){
  const value=data[field]
  if(typeof value!=='string'||value.length>max)return json({error:'invalid'},400)
  card[field]=value.trim()
 }
 if(!card.to||!card.body||!Object.hasOwn(types,card.kind)||!designs.has(card.design)||!inks.has(card.ink)||!seals.has(card.seal))return json({error:'invalid'},400)
 if(data.color!==undefined){
  if(typeof data.color!=='string'||!Object.hasOwn(palettes,data.color))return json({error:'invalid_color'},400)
  card.color=data.color
 }
 if(data.stickers!==undefined){
  if(!Array.isArray(data.stickers)||data.stickers.length>maxStickers||
   !data.stickers.every(key=>typeof key==='string'&&Object.hasOwn(stickers,key)))return json({error:'invalid_stickers'},400)
  card.stickers=data.stickers
 }
 if(data.layout!==undefined){
  const valid=Array.isArray(data.layout)&&data.layout.length===card.stickers?.length&&data.layout.length<=maxStickers&&
   data.layout.every((m,i)=>m&&m.key===card.stickers[i]&&Number.isFinite(m.x)&&m.x>=.08&&m.x<=.92&&
    Number.isFinite(m.y)&&m.y>=.08&&m.y<=.92&&Number.isFinite(m.size)&&m.size>=.08&&m.size<=.3&&
    Number.isFinite(m.angle)&&m.angle>=-180&&m.angle<=180&&
    (m.zone===undefined||m.zone==='scene'||m.zone==='paper'))
  if(!valid)return json({error:'invalid_layout'},400)
  card.layout=data.layout.map(({key,x,y,size,angle,zone})=>({key,x,y,size,angle,...(zone&&{zone})}))
 }
 if(data.postcard!==undefined){
  const postcard=data.postcard
  if(!postcard||!['border','seal','sealColor','signatureInk'].every(key=>postcardOptions[key].includes(postcard[key]))||
   (postcard.paper!==undefined&&!postcardOptions.paper.includes(postcard.paper))||
   !Number.isInteger(postcard.lights)||postcard.lights<0||postcard.lights>postcardOptions.maxLights)
   return json({error:'invalid_postcard'},400)
  const {border,paper,seal,sealColor,signatureInk,lights,signature}=postcard
  const pointIsValid=point=>Array.isArray(point)&&point.length===2&&point.every(n=>Number.isInteger(n)&&n>=0&&n<=1000)
  if(!Array.isArray(signature)||signature.length>12||
   !signature.every(line=>Array.isArray(line)&&line.length>0&&line.length<=420&&line.every(pointIsValid))||
   signature.reduce((total,line)=>total+line.length,0)>420)
   return json({error:'invalid_signature'},400)
  const {paths=[],face='print',texture='grain',foil=false}=postcard
  if(!['print','book','hand'].includes(face)||!['grain','linen','smooth'].includes(texture)||typeof foil!=='boolean'||
    !Array.isArray(paths)||paths.length>80||!paths.every(p=>p&&typeof p.color==='string'&&/^#[0-9a-f]{6}$/i.test(p.color)&&Array.isArray(p.points)&&p.points.length<=600&&p.points.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i?900:1080)))))return json({error:'drawing'},400)
  card.postcard={paths:paths.map(({points,color})=>({points,color})),face,texture,foil,border,...(paper&&{paper}),seal,sealColor,signatureInk,lights,signature}
 }
 const stored=await db.batch([
  db.prepare('INSERT INTO cards(id,payload) VALUES(?,?) ON CONFLICT(id) DO NOTHING').bind(card.id,JSON.stringify(card)),
  db.prepare("INSERT OR IGNORE INTO review(id,state) VALUES(?,?)").bind(card.id,event?.moderate?'pending':'visible'),
  db.prepare('SELECT state FROM review WHERE id=?').bind(card.id),
  db.prepare('SELECT payload FROM cards WHERE id=?').bind(card.id),
 ])
 const state=stored[2].results[0].state
 if(state!=='visible')return json({pending:true},202)
 return json(JSON.parse(stored[3].results[0].payload),201)
}

async function reactionRequest(request,url,db){
 const read=request.method==='GET'
 if(!read&&request.method!=='POST')return json({error:'method'},405)
 const card=url.searchParams.get('card')
 if(!card&&read){
  const {results}=await db.prepare('SELECT card_id, emoji, COUNT(*) AS total FROM reactions WHERE card_id NOT IN (SELECT id FROM review WHERE state<>\'visible\') GROUP BY card_id, emoji' ).all()
  return json({counts:results.filter(x=>demoOnly?sample(x.card_id):real(x.card_id))})
 }
 if(!await available(db,card))return json({error:'invalid_card'},400)
 const token=request.headers.get('X-Visitor')||''
 if(!/^[0-9a-f-]{36}$/.test(token))return json({error:'visitor'},400)
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(card+'|'+token))
 const visitor=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
 const list=db.prepare('SELECT emoji,nickname,visitor=? AS mine FROM reactions WHERE card_id=? ORDER BY emoji,nickname').bind(visitor,card)
 if(read)return json({people:(await list.all()).results})
 if(request.headers.get('Origin')!==url.origin)return json({error:'origin'},403)
 if(!request.headers.get('Content-Type')?.startsWith('application/json')||Number(request.headers.get('Content-Length')||0)>512)return json({error:'format'},400)
 if(await limit(request,db,'emoji',150))return json({error:'slow'},429)
 const raw=await request.text()
 if(raw.length>512)return json({error:'too_large'},413)
 let data
 try{data=JSON.parse(raw)}catch{return json({error:'invalid'},400)}
 if(!data||typeof data.name!=='string'||data.name.length>30||/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(data.name))return json({error:'name'},400)
 const {emoji}=data
 if(emoji!==null&&(!Number.isInteger(emoji)||emoji<0||emoji>4))return json({error:'emoji'},400)
 const change=emoji===null
  ?db.prepare('DELETE FROM reactions WHERE card_id=? AND visitor=?').bind(card,visitor)
  :db.prepare('INSERT INTO reactions(card_id,visitor,emoji,nickname) VALUES(?,?,?,?) ON CONFLICT(card_id,visitor) DO UPDATE SET emoji=excluded.emoji,nickname=excluded.nickname').bind(card,visitor,emoji,data.name.trim())
 const [,updated]=await db.batch([change,list])
 return json({people:updated.results})
}

export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(['/api/admin','/api/screen','/api/report'].includes(url.pathname)){
   try{return await moderation(request,url,env)}catch{return json({error:'unavailable'},503)}
  }
  if(url.pathname==='/api/reactions'){
   try{return await reactionRequest(request,url,env.DB)}
   catch{return json({error:'unavailable'},503)}
  }
  if(url.pathname==='/api/cards'){
   if(demoOnly){
    if(request.method==='GET')return json({cards:[],next:null})
    return json({error:'demo_only'},405)
   }
   try{return await cardsRequest(request,url,env.DB)}
   catch(error){console.error('Cards request failed',error.message);return json({error:'unavailable'},503)}
  }
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers})
  if(['/demo/','/demo.html'].includes(url.pathname)||(url.pathname==='/'&&url.searchParams.get('demo')==='100')){
   return new Response(null,{status:302,headers:{...headers,Location:'/demo'}})
  }
  if(['/admin','/admin/'].includes(url.pathname))url.pathname='/admin.html'
  if(url.pathname==='/'||url.pathname==='/demo')url.pathname='/index.html'
  const asset=await env.ASSETS.fetch(new Request(url,request))
  const response=new Response(asset.body,asset)
  for(const [key,value] of Object.entries(headers))response.headers.set(key,value)
  return response
 }
}
