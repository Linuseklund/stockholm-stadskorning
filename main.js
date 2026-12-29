import {thumbSteer,selectedSpeed,adjustSpeed,releaseGas,pressBrake} from './controls.js'
import {installSection,attachInstaller,portrait} from './mobile.js'
import '@fontsource-variable/inter'
import './style.css'
import {prepare,starts,district,near,round,abs,min,max,hypot} from './city.js'
import {createWorld} from './world.js'
import {createDrive,findStart} from './drive.js'
import {map,dial} from './hud.js'
import {icon} from './icons.js'
const $=s=>document.getElementById(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const modal=$('modal'),content=$('content')
let city,world,drive,g
try{
 city=prepare(window.STOCKHOLM_DATA || await (await fetch('/city.json')).json())
 world=createWorld(city,$('view'))
 drive=createDrive(city,e=>{toast(e.title,e.detail,e.advice?'book':'warn',!e.advice);tone(e.advice?540:325)})
 g=drive.g;drive.teleport(findStart(city,starts[6]))
}catch(e){
 $('load').textContent='Kunde inte starta 3D-vyn. Kontrollera WebGL 2 och ladda om sidan.'
 throw e
}
let timeout,dirty=true,lastSpeed=-1,lastMap=null,lastFlash=false,quiet=false,muted=true,ctx,gain,engine
for(let item of document.querySelectorAll('[data-icon]'))item.innerHTML=icon(item.dataset.icon)
function toast(title,detail='',symbol='pin',bad=false){
 if(quiet&&symbol=='book')return
 let t=$('toast');t.hidden=false;t.className=bad?'bad':''
 t.innerHTML=icon(symbol,24)+'<div><strong>'+esc(title)+'</strong>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div>'
 clearTimeout(timeout);timeout=setTimeout(()=>t.hidden=true,detail?4800:1800)
}
function tone(hz){
 if(!ctx||muted)return
 let o=ctx.createOscillator(),v=ctx.createGain();o.connect(v);v.connect(ctx.destination)
 v.gain.value=.08;v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18)
 o.frequency.value=hz;o.start();o.stop(ctx.currentTime+.2)
}
$('audio').onclick=()=>{
 if(!ctx){ctx=new AudioContext();engine=ctx.createOscillator();gain=ctx.createGain();engine.type='triangle';engine.connect(gain);gain.connect(ctx.destination);gain.gain.value=0;engine.start()}
 ctx.resume();muted=!muted;$('audio').innerHTML=icon(muted?'muted':'volume')
 $('audio').ariaLabel=muted?'Slå på ljud':'Stäng av ljud';tone(500)
}
const cruise=$('cruise'),wheel=$('wheel')
let steeringTouch=null
function preference(key,fallback){
 try{return JSON.parse(localStorage.getItem('stad.'+key))??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem('stad.'+key,JSON.stringify(value))}catch{}
}
g.training=preference('training',true)
g.assist=preference('assist',true)
g.autoHold=preference('autoHold',true)
$('hud').classList.toggle('arrow-mode',preference('arrows',false))
function toggleHold(){
 if(g.v<0||g.keys.has('ArrowDown')||g.keys.has('KeyS')||g.keys.has('Space')){
  toast(g.v<0?'Stanna innan du kör framåt':'Släpp bromsen först','','timer')
  return
 }
 drive.toggleCruise()
 dirty=true
}
function changeTarget(direction){
 adjustSpeed(g,direction)
 dirty=true
}
cruise.onclick=toggleHold
$('slower').onclick=()=>changeTarget(-1)
$('faster').onclick=()=>changeTarget(1)
const coach=$('coach'),brake=document.querySelector('[data-key="Space"]')
function updateCoach(){
 let hint=g.hint
 if(!g.running&&/^(Vänta|Rött)/.test(hint))hint+=' · Tryck på '+(matchMedia('(pointer:coarse),(max-width:810px)').matches?'Broms':'mellanslag')
 if(!hint&&g.v===0&&!g.cruise&&!g.metres)hint='Välj fart med − och + · Tryck på Kör'
 if(!g.training||quiet)hint=''
 if(coach.lastElementChild.textContent!==hint){
  coach.lastElementChild.textContent=hint
  coach.hidden=!hint
 }
 const label=g.stopping?'Stannar':'Broms'
 if(brake.textContent!==label)brake.textContent=label
}
function update(){
 updateCoach()
 const v=round(abs(g.v)*3.6),flash=g.elapsed%.8<.42
 const target=selectedSpeed(g)
 const label=g.cruise?target+' km/h':'Kör '+target
 if(cruise.lastElementChild.textContent!==label||dirty){
  cruise.lastElementChild.textContent=label
  cruise.setAttribute('aria-pressed',String(!!g.cruise))
  cruise.setAttribute('aria-label',g.cruise?'Pausa farthållaren, '+target+' km/h':'Kör i '+target+' km/h')
  $('slower').disabled=target<=5
  $('faster').disabled=target>=(g.assist&&g.limit>0?min(110,g.limit):110)
 }
 $('rim').style.transform='rotate('+(g.steer*146)+'deg)'
 $('limit').classList.toggle('capped',g.assist&&g.limit>0&&g.v>0&&v===g.limit)
 if(v!=lastSpeed||dirty){
  $('number').textContent=v;dial($('dial'),v);lastSpeed=v
 }
 if(flash&&!lastFlash&&g.signal)tone(790)
 lastFlash=flash
 $('leftLight').style.visibility=g.signal==-1&&flash?'visible':'hidden'
 $('rightLight').style.visibility=g.signal==1&&flash?'visible':'hidden'
 $('gear').textContent=g.v<0?'R':'D'
 $('limit').hidden=g.limit<=0;$('limit').textContent=g.limit
 $('limit').classList.toggle('over',v>g.limit)
 $('street').textContent=g.street
 $('district').textContent=district(g.x,g.z)+', Stockholm'
 $('timer').textContent=clock(g.elapsed)
 let count=g.events.filter(e=>!e.advice).length
 $('count').textContent=count;$('session').lastElementChild.textContent=count==1?'anmärkning':'anmärkningar'
 $('count').className=count?'bad':''
 if(!lastMap||hypot(g.x-lastMap.x,g.z-lastMap.z)>1.1||abs(g.a-lastMap.a)>.05||dirty){
  map($('mini'),city,g);lastMap={x:g.x,z:g.z,a:g.a}
 }
}
function open(title,html){
 clearInput();$('toast').hidden=true
 modal.querySelector('h2').textContent=title;content.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function close(){modal.close();g.keys.clear();dirty=true}
$('close').onclick=close
modal.oncancel=e=>{e.preventDefault();close()}
modal.onclick=e=>{if(e.target===modal)close()}
$('camera').onclick=()=>{g.cam=(g.cam+1)%3;dirty=true;toast(['Bakom bilen','Förarvy','Överblick'][g.cam],'','camera')}
const btn=(id,label,symbol='',type='primary')=>'<button class="'+type+'" id="'+id+'">'+(symbol?icon(symbol,18):'')+label+'</button>'
function session(){
 let n=g.events.filter(e=>!e.advice).length
 open('Körpass pausat','<div class="summary">'+[[clock(g.elapsed),'Tid'],[(g.metres/1000).toFixed(2).replace('.',',')+' km','Sträcka'],[n,'Anmärkningar']].map(([value,label])=>'<div><strong>'+value+'</strong><small>'+label+'</small></div>').join('')+'</div>'+
 btn('resume','Fortsätt köra','play')+'<h3>Återkoppling</h3>'+
 (g.events.length?g.events.map(e=>'<div class="row"><div><strong class="'+(e.advice?'':'bad')+'">'+(e.advice?'Råd · ':'')+esc(e.title)+'</strong><small>'+esc(e.street)+' · '+clock(e.time)+'<br>'+esc(e.detail)+'</small></div></div>').join(''):'<small>Inga anmärkningar än. Här ser du händelser och råd under körpasset.</small>')+
 btn('new','Nytt körpass','reset','secondary')+btn('guide','Regler och kontroller','book','secondary'))
 $('resume').onclick=close;$('guide').onclick=settings
 $('new').onclick=()=>{drive.restart();close();toast('Nytt körpass','','reset')}
}
function settings(){
 open('Inställningar', '<label class="row"><span>Övningsläge<small>Bilen hjälper dig hålla körfältet när du släpper ratten och saktar in när du svänger kraftigt. Tryck en gång på Broms för att stanna eller håll inne för att bromsa hårdare. Du väljer väg och bromsar själv för trafiken.</small></span><input type="checkbox" id="training" '+(g.training?'checked':'')+'></label>'+
 '<label class="row"><span>Håll farten när jag släpper gasen<small>Aktiveras från 5 km/h. Bromsa eller tryck på den gröna fartknappen för att avbryta.</small></span><input type="checkbox" id="autoHold" '+(g.autoHold?'checked':'')+'></label>'+
 '<label class="row"><span>Fartbegränsare<small>Begränsar gas och farthållare till kartans hastighetsgräns där den är känd.</small></span><input type="checkbox" id="assist" '+(g.assist?'checked':'')+'></label>'+
 '<div class="touchGuide"><label class="row">Styr med pilar i stället för ratt<input type="checkbox" id="arrows" '+($('hud').classList.contains('arrow-mode')?'checked':'')+'></label></div>'+
 '<small>Välj hastighet med − och + och tryck på Kör. Under körningen kan du justera farten med samma knappar. Du behöver själv bromsa inför korsningar, köer och lägre hastighetsgränser.</small><h3>App</h3>'+installSection()+'<label class="row">Visa övningsråd<input type="checkbox" id="advice" '+(!quiet?'checked':'')+'></label><label class="row">Visa tangenttips<input type="checkbox" id="hints" '+(!$('help').hidden?'checked':'')+'></label><div class="touchGuide"><h3>Kör med två tummar</h3><small>Tryck på Kör och dra ratten i sidled med vänster tumme. Släpp ratten efter svängen. Med övningsläget på får du hjälp att räta upp bilen. De små gröna pilarna slår på och av blinkers. Stanna med Broms innan du backar. Dra på vägen för att titta åt sidan, släpp för att titta framåt.</small></div><h3>Tangentbord</h3>'+
 [['Kör och styr','W A S D / piltangenter'],['Bromsa till stopp','Mellanslag'],['Starta eller pausa farthållaren','F'],['Ändra vald fart','− / +'],['Backa från stillastående','S / ↓'],['Blinka vänster / höger','Q / E'],['Titta vänster / höger / bakåt','Z / X / B'],['Byt kamera','C'],['Karta och startplats','M'],['Tillbaka på vägen','R'],['Paus och anmärkningar','Esc / P']].map(([a,b])=>'<div class="row">'+a+'<span>'+b+'</span></div>').join('')+
 '<h3>Så fungerar bedömningen</h3><small>Simulatorn kontrollerar hastighet där gränsen är känd, rött ljus, stopplikt, enkelriktning, kollisioner och vissa situationer med väjningsplikt, även vid övergångsställen. Tryck på bromsen för att vänta vid start. I övningsläget får du korta råd före vissa trafiksituationer. Blinkers och placering ger övningsråd. Anmärkningarna följer simuleringen och motsvarar ingen officiell bedömning.</small><h3>Om kartan</h3><small>Gator och hus bygger på <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-bidragsgivare, ODbL</a> via BBBike. <a id="download" href="/city.json" download="Stockholm-ODbL.json">Hämta kartdata</a>. Hastighetsskyltar och förbud mot infart placeras utifrån vägdata. Skyltar kan saknas eller vara felplacerade. Signalfaser, trafik, byggnaders utseende och körfält är simulerade. Broar och korsningar är förenklade, tunnlar utelämnade. Följ alltid skyltningen på plats.</small>'+btn('ok','Tillbaka till körningen'))
 $('training').onchange=e=>{g.training=e.target.checked;save('training',g.training)}
 $('autoHold').onchange=e=>{g.autoHold=e.target.checked;save('autoHold',g.autoHold);g.cruise=0}
 $('assist').onchange=e=>{g.assist=e.target.checked;save('assist',g.assist);g.cruise=0}
 $('arrows').onchange=e=>{const on=e.target.checked;$('hud').classList.toggle('arrow-mode',on);save('arrows',on)}
 attachInstaller()
 if(window.STOCKHOLM_DATA)$('download').onclick=e=>{
  let url=URL.createObjectURL(new Blob([JSON.stringify(window.STOCKHOLM_DATA)],{type:'application/json'}))
  e.currentTarget.href=url;setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 $('ok').onclick=close;$('advice').onchange=e=>quiet=!e.target.checked;$('hints').onchange=e=>$('help').hidden=!e.target.checked
}
function choose(n){
 if(!n)return
 drive.teleport(n);close();toast(g.street,'Bilen har placerats på vägen.')
}
function locations(){
 open('Välj startplats','<canvas id="bigmap" width="900" height="552" aria-label="Välj en gata på kartan"></canvas><input id="search" placeholder="Sök gata i Stockholm" aria-label="Sök gata" autocomplete="off"><div id="results"></div><small>Välj en gata eller tryck på kartan för att flytta bilen. Körpasset fortsätter. Skyltningen är delvis simulerad.</small>')
 map($('bigmap'),city,g,true)
 $('bigmap').onclick=e=>{
  let rect=e.target.getBoundingClientRect(),x=350+((e.clientX-rect.left)/rect.width-.5)*8100,z=-70+((e.clientY-rect.top)/rect.height-.5)*4968
  let best=Infinity,spot
  for(let s of city.segments){
   if(s.road.tunnel||!s.name||s.k>=8||s.len<6)continue
   let p=near(s,x,z);if(p.d<best){best=p.d;spot=p}
  }
  choose(spot)
 }
 function results(){
  let q=$('search').value.toLowerCase().trim()
  let rows=q?[...city.streets.keys()].filter(a=>a.toLowerCase().includes(q)).sort((a,b)=>a.toLowerCase().indexOf(q)-b.toLowerCase().indexOf(q)||a.localeCompare(b,'sv')).slice(0,45).map(n=>[n]):[starts[6],...starts.filter((_,i)=>i!=6)]
  let el=$('results');el.innerHTML=''
  for(let row of rows){
   let n=findStart(city,row);if(!n)continue
   let b=document.createElement('button');b.className='row'
   b.innerHTML='<strong>'+esc(row[0])+'</strong><small>'+esc(row[1]||district(n.x??n.s.x,n.z??n.s.z))+'</small>'
   b.onclick=()=>choose(n);el.append(b)
  }
  if(!el.children.length)el.innerHTML='<p>Hittade ingen gata med det namnet.</p>'
 }
 $('search').oninput=results;$('search').onkeydown=e=>{if(e.key=='Enter')$('results').firstElementChild?.click()};results()
}
$('map').onclick=$('location').onclick=locations
$('pause').onclick=$('session').onclick=session
$('settings').onclick=$('help').onclick=settings
function reset(){clearInput();drive.reset();toast('Bilen är tillbaka på vägen','','reset');dirty=true}
$('restore').onclick=reset
function press(code){
 if(modal.open||portrait.matches)return
 if(code=='Escape'||code=='KeyP')return session()
 if(code=='KeyF')return toggleHold()
 if(code=='NumpadAdd')return changeTarget(1)
 if(code=='NumpadSubtract')return changeTarget(-1)
 if(code=='KeyC')return $('camera').click()
 if(code=='KeyM')return locations()
 if(code=='KeyR')return reset()
 if(!['KeyQ','KeyE','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyS','KeyA','KeyD','Space','KeyZ','KeyX','KeyB'].includes(code))return
 g.running=true
 if(code==='Space')pressBrake(g)
 if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(code)){
  g.stopping=false
  g.cruise=0;g.preset=0
 }
 if(code=='KeyQ'||code=='KeyE')drive.blink(code=='KeyQ'?-1:1)
 g.keys.add(code)
}
addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(!e.repeat)press(e.key=='+'?'NumpadAdd':e.key=='-'?'NumpadSubtract':e.code)
})
function releaseKey(code,normal){
 if(g.keys.delete(code)&&normal&&(code=='KeyW'||code=='ArrowUp'))releaseGas(g)
}
addEventListener('keyup',e=>releaseKey(e.code,true))
const touches=new Map()
function release(event){
 const b=touches.get(event.pointerId)
 if(!b)return
 touches.delete(event.pointerId)
 if(![...touches.values()].includes(b)){
  b.classList.remove('held')
  releaseKey(b.dataset.key,event.type==='pointerup')
 }
}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b);b.classList.add('held');press(b.dataset.key)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=release
}
wheel.onpointerdown=e=>{
 if(steeringTouch||modal.open||portrait.matches)return
 e.preventDefault()
 wheel.setPointerCapture(e.pointerId)
 steeringTouch={id:e.pointerId,x:e.clientX,travel:wheel.clientWidth*.51}
 wheel.classList.add('held')
 g.running=true;g.wheel=0
}
wheel.onpointermove=e=>{
 if(e.pointerId===steeringTouch?.id)g.wheel=thumbSteer(e.clientX-steeringTouch.x,steeringTouch.travel)
}
function releaseWheel(e){
 if(e&&e.pointerId!==steeringTouch?.id)return
 steeringTouch=null;g.wheel=null;wheel.classList.remove('held')
}
wheel.onlostpointercapture=wheel.onpointercancel=wheel.onpointerup=releaseWheel
let looking=null
const surface=$('view')
surface.onpointerdown=e=>{
 if(e.pointerType=='mouse'||looking)return
 surface.setPointerCapture(e.pointerId)
 looking={id:e.pointerId,x:e.clientX}
}
surface.onpointermove=e=>{
 if(e.pointerId!==looking?.id)return
 const dx=e.clientX-looking.x
 g.keys.delete('KeyZ');g.keys.delete('KeyX')
 if(abs(dx)>30)press(dx<0?'KeyZ':'KeyX')
}
surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>{
 if(e.pointerId!==looking?.id)return
 looking=null;g.keys.delete('KeyZ');g.keys.delete('KeyX')
}
function clearInput(){
 releaseWheel()
 for(const pointerId of touches.keys())release({pointerId})
 looking=null;g.keys.clear();g.look=0
}
function suspend(){
 clearInput()
 if(g.running&&!modal.open)session()
}
function orient(){
 clearInput()
 $('hud').inert=portrait.matches
 if(modal.open)modal.inert=portrait.matches
 dirty=true
}
portrait.addEventListener('change',orient)
orient()
addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
$('touch').oncontextmenu=e=>e.preventDefault()

addEventListener('resize',()=>dirty=true)
let last=performance.now()
function frame(now){
 let dt=min(.2,(now-last)/1000);last=now
 if(gain){gain.gain.setTargetAtTime(muted||portrait.matches||modal.open||!g.running?0:.026,ctx.currentTime,.05);engine.frequency.value=39+abs(g.v)*4}
 if(!portrait.matches&&!modal.open&&(g.running||dirty)){
  for(let rem=dt;rem>0;rem-=.02)drive.tick(min(rem,.02))
  world.render(g,dt);update();dirty=false
  $('load').hidden=true;$('hud').hidden=false
 }
 requestAnimationFrame(frame)
}
document.fonts.ready.then(()=>dirty=true)
requestAnimationFrame(frame)
