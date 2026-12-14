import {demoNotes,localizedNote} from './demo-notes.js'
import {renderPostcard,asPostcard} from './postcard.js'
import {setLanguage} from './language.js'
const el=id=>document.getElementById(id),en=location.search==='?en',L=(th,eng)=>en?eng:th
setLanguage(en?'en':'th')
el('lang').textContent=L('English','ไทย')
el('lang').onclick=()=>location.search=en?'':'en'
let key='',data,rows=[],limit=12
const api=async(action,options={})=>{
 const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-Admin':encodeURIComponent(key)},body:JSON.stringify({action,...options})})
 const d=await r.json()
 if(!r.ok)throw Error(({setup:L('ตั้งค่า ADMIN_PASSWORD ใน Cloudflare ก่อน','Set ADMIN_PASSWORD in Cloudflare first'),login:L('รหัสไม่ถูกต้อง','Wrong password'),date:L('ตรวจเวลาเริ่มและจบ','Check dates'),slow:L('รอสักครู่แล้วลองใหม่','Try again shortly')})[d.error]||L('ดำเนินการไม่ได้','Request failed'))
 return d
}
function run(fn){return async e=>{e.preventDefault();el('msg').textContent='';try{await fn()}catch(error){el('msg').textContent=error.message;el('msg').scrollIntoView()}}}
function stamp(n){if(!n)return '';const d=new Date(n);return new Date(n-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
async function reload(){
 data=await api('dashboard')
 let cards=demoNotes
 if(!data.demoOnly){
  cards=[];let before
  do{const page=await api('list',{before});cards.push(...page.cards);before=page.next}while(before)
 }
 rows=cards.map(c=>({...localizedNote(c,en?'en':'th'),...data.review.find(r=>r.id===c.id),flags:data.flags.find(f=>f.id===c.id)?.total||0,people:data.reactions.filter(p=>p.card_id===c.id)})).filter(c=>c.state!=='deleted')
 el('stats').textContent=(data.demoOnly?'Demo · ':'')+[L('การ์ด','Cards'),L('อวยพร','Wishes'),L('ขอบคุณ','Thanks'),L('อีโมจิ','Reactions'),L('รอตรวจ','Pending')].map((s,i)=>s+' '+[rows.length,rows.filter(c=>c.kind==='wish').length,rows.filter(c=>c.kind==='thanks').length,rows.reduce((a,c)=>a+c.people.length,0),rows.filter(c=>c.state==='pending').length][i]).join(' · ')
 el('start').value=stamp(data.schedule.starts);el('end').value=stamp(data.schedule.ends);el('review').checked=!!data.schedule.moderate
 el('login').hidden=true;el('office').hidden=false;draw()
}
function draw(){
 const q=el('query').value.toLowerCase(),filter=el('filter').value
 const records=rows.filter(c=>[c.to,c.from,c.body].join(' ').toLowerCase().includes(q)&&(!filter||c.state===filter||filter==='reported'&&c.flags||filter==='screen'&&c.screen))
 el('more').hidden=records.length<=limit
 el('records').replaceChildren(...records.slice(0,limit).map(c=>{
  const article=document.createElement('article'),preview=document.createElement('aside'),section=document.createElement('section')
  preview.className='postcard';renderPostcard(preview,asPostcard(c),{compact:true});article.append(preview,section)
  function add(label,action,visitor){
   const button=document.createElement('button');button.textContent=label
   button.onclick=run(async()=>{
    if(['delete','reaction'].includes(action)&&!confirm(L('ยืนยันการลบถาวร','Permanently delete?')))return
    await api(action,{id:c.id,visitor});await reload()
   });section.append(button)
  }
  if(c.flags)add(L('ปิดรายงาน','Resolve reports')+' ('+c.flags+')','resolve')
  if(c.state==='pending'||c.state==='hidden')add(c.state==='pending'?L('อนุมัติ','Approve'):L('แสดงอีกครั้ง','Restore'),'visible')
  else{add(L('ซ่อน','Hide'),'hidden');add(c.screen?L('นำออกจากจอ','Remove from screen'):L('เลือกขึ้นจอ','Show on screen'),c.screen?'unscreen':'screen')}
  add(L('ลบทั้งใบ','Delete card'),'delete')
  section.append(document.createElement('hr'))
  for(const p of c.people)add(['❤️','🫶','🎄','😂','✨'][p.emoji]+' '+(p.nickname||L('ไม่ระบุชื่อ','Anonymous'))+' ×','reaction',p.visitor)
  return article
 }))
}
el('login').onsubmit=run(async()=>{key=el('pass').value;el('pass').value='';await reload()})
el('settings').onsubmit=run(async()=>{await api('schedule',{starts:Date.parse(el('start').value)||0,ends:Date.parse(el('end').value)||0,moderate:el('review').checked});await reload();el('msg').textContent=L('บันทึกแล้ว','Saved')})
el('logout').onclick=()=>location.reload()
el('reload').onclick=run(reload)
el('query').oninput=el('filter').onchange=()=>{limit=12;draw()}
el('more').onclick=()=>{limit+=12;draw()}
function download(text,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='HITAP-mailroom.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
el('backup').onclick=()=>download(JSON.stringify({schedule:data.schedule,cards:rows},(k,v)=>k==='visitor'?undefined:v),'json')
el('csv').onclick=()=>{
 const esc=s=>'"'+String(s??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 download('\ufeffid,kind,to,from,body,state,reactions,reports\r\n'+rows.map(c=>[c.id,c.kind,c.to,c.from,c.body,c.state||'visible',c.people.length,c.flags].map(esc).join(',')).join('\r\n'),'csv')
}
