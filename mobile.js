let pending
let status='Förbereder offlinekörning…'
const standalone=()=>window.navigator.standalone || matchMedia('(display-mode: standalone)').matches

function updateStatus(message){
 status=message
 const label=document.getElementById('offlineStatus')
 if(label)label.textContent=message
}
if(import.meta.env.PROD && !window.STOCKHOLM_DATA && 'serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'})
  .then(()=>navigator.serviceWorker.ready)
  .then(()=>updateStatus('Klar för offlinekörning'))
  .catch(()=>updateStatus('Kunde inte spara appen offline. Kontrollera anslutningen.'))
}else status=window.STOCKHOLM_DATA?'Du kör den fristående versionen.':'Offlinekörning kräver den publicerade appen.'

window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 pending=event
 document.getElementById('install')?.removeAttribute('hidden')
})
window.addEventListener('appinstalled',()=>{
 pending=null
 document.getElementById('installInfo')?.remove()
})

export function installSection(){
 if(window.STOCKHOLM_DATA)return ''
 return '<section class="appInfo"><img src="/icon-192.png" width="46" height="46" alt="">'+
 '<div><strong>Stadskörning Stockholm</strong><small id="offlineStatus">'+status+'</small></div></section>'+
 (standalone()?'':'<div id="installInfo"><button class="primary" id="install" '+(pending?'':'hidden')+'>Installera appen</button>'+
 '<small>På iPhone öppnar du i Safari och väljer Dela → Lägg till på hemskärmen. På Android väljer du Installera app eller Lägg till på startskärmen i Chromes meny.</small></div>')
}
export function attachInstaller(){
 const button=document.getElementById('install')
 if(button)button.onclick=async()=>{
  if(!pending)return
  const prompt=pending
  pending=null
  button.hidden=true
  await prompt.prompt()
 }
}

export const portrait=matchMedia('(orientation: portrait) and (any-pointer: coarse)')
async function lockLandscape(){
 try{await screen.orientation?.lock?.('landscape')}catch{
  // iOS and in-browser sessions may require physical rotation instead.
 }
}
if(standalone())lockLandscape()
const fullscreen=document.getElementById('landscape')
if(document.fullscreenEnabled && screen.orientation?.lock){
 fullscreen.hidden=false
 fullscreen.onclick=async()=>{
  try{
   if(!document.fullscreenElement)await document.documentElement.requestFullscreen()
   await lockLandscape()
  }catch{
   document.getElementById('orientationHint').textContent='Vrid mobilen med rotationslåset avstängt för att fortsätta.'
  }
  fullscreen.hidden=!!document.fullscreenElement
 }
 document.addEventListener('fullscreenchange',()=>fullscreen.hidden=!!document.fullscreenElement)
}

// Safari can still start a browser gesture in standalone mode. Keep native
// scrolling in dialogs and let the driving controls handle simultaneous taps.
for(const type of ['gesturestart','gesturechange','dblclick']){
 document.addEventListener(type,event=>{
  if(!event.target.closest('input,textarea'))event.preventDefault()
 },{passive:false})
}
document.addEventListener('touchend',event=>{
 if(event.target.closest('#view,#touch [data-key],#wheel'))event.preventDefault()
},{passive:false})
