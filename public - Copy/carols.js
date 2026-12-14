export function installCarols(player,button,onSound){
 const el=id=>document.getElementById(id)
 const tracks=[['jingle-bells','Jingle Bells'],['merry-christmas','We Wish You a Merry Christmas']]
 let index=Math.floor(Math.random()*2),enabled=true,fadeTimer,changing=false
 const read=(key,d)=>{try{return localStorage.getItem('mailroom-'+key)??d}catch{return d}}
 const save=(key,v)=>{try{localStorage.setItem('mailroom-'+key,v)}catch{}}
 enabled=read('music','on')!=='off'
 const slider=el('volume'),effects=el('effects')
 slider.value=read('volume','30');player.volume=slider.value/100
 effects.checked=read('effects','off')==='on';onSound(effects.checked)
 effects.onchange=()=>{onSound(effects.checked);save('effects',effects.checked?'on':'off')}
 slider.oninput=()=>{clearInterval(fadeTimer);player.volume=slider.value/100;save('volume',slider.value)}
 function reflect(playing){
  button.setAttribute('aria-pressed',String(playing))
  el('play-track').textContent=playing?'Ⅱ':'▶'
  el('play-track').setAttribute('aria-label',document.documentElement.lang==='th'?(playing?'หยุดชั่วคราว':'เล่น'):(playing?'Pause':'Play'))
  button.title=el('track').textContent=tracks[index][1]
 }
 function fade(up){
  clearInterval(fadeTimer)
  const from=player.volume,t=Date.now()
  fadeTimer=setInterval(()=>{
   const p=Math.min(1,(Date.now()-t)/550)
   player.volume=from*(1-p)+(up?slider.value/100:0)*p
   if(p===1)clearInterval(fadeTimer)
  },30)
 }
 async function start(){
  if(!player.getAttribute('src')||player.error)player.src='/'+tracks[index][0]+'.mp3'
  try{await player.play()}catch{if(player.paused)reflect(false)}
 }
 function change(){
  clearInterval(fadeTimer);changing=false;index=1-index;player.volume=0
  player.src='/'+tracks[index][0]+'.mp3';reflect(false)
  if(enabled)start()
 }
 player.onplaying=()=>{reflect(true);fade(true)}
 player.onpause=()=>reflect(false)
 player.ontimeupdate=()=>{if(!player.paused&&!changing&&player.duration-player.currentTime<.8){changing=true;fade(false)}}
 player.onended=()=>{if(enabled)change()}
 button.onclick=el('play-track').onclick=()=>{
  enabled=player.paused;save('music',enabled?'on':'off')
  if(enabled)start()
  else{player.pause();reflect(false)}
 }
 el('next-track').onclick=el('previous-track').onclick=()=>{enabled=true;save('music','on');change()}
 const mixer=el('mixer'),mix=el('mix')
 function show(open){mixer.hidden=!open;mix.setAttribute('aria-expanded',String(open))}
 mix.onclick=()=>show(mixer.hidden)
 document.addEventListener('click',e=>{
  if(!mix.contains(e.target)&&!mixer.contains(e.target))show(false)
  if(enabled&&player.paused&&!button.contains(e.target)&&!mixer.contains(e.target)&&!mix.contains(e.target))start()
 },true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape')show(false)
  if(enabled&&player.paused&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!button.contains(e.target)&&!mixer.contains(e.target))start()
 })
 reflect(false)
 if(enabled)start()
}
