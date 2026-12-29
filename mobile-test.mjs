import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4191,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--enable-unsafe-swiftshader']})
try{
 const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:1})
 const p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(60000)
 await p.goto('http://127.0.0.1:4191/')
 await p.locator('#rotate').waitFor()
 if(process.env.CAPTURE)await p.screenshot({path:'raw/rotate.png'})
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 console.log('Offline cache ready')
 for(const [width,height] of [[568,320],[667,375],[844,390]]){
  await p.setViewportSize({width,height})
  await p.locator('#rotate').waitFor({state:'hidden'})
  await p.locator('#hud').waitFor()
  const clipped=await p.locator('header button, #touch button, #speed, #map').evaluateAll(nodes=>nodes.filter(n=>{
   const {x,y,right,bottom}=n.getBoundingClientRect()
   return x<0 || y<0 || right>innerWidth || bottom>innerHeight
  }).map(n=>n.id||n.dataset.key))
  assert.deepEqual(clipped,[])
  if(process.env.CAPTURE)await p.screenshot({path:'raw/app'+width+'.png'})
 }
 await p.tap('#settings')
 await p.locator('#offlineStatus').getByText('Klar för offlinekörning').waitFor()
 await p.tap('#close')
 const cdp=await context.newCDPSession(p)
 const points=await p.locator('[data-key="ArrowUp"],[data-key="ArrowRight"]').evaluateAll(bs=>bs.map((b,id)=>{
  let r=b.getBoundingClientRect()
  return {x:r.x+r.width/2,y:r.y+r.height/2,id}
 }))
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
 await p.waitForFunction(()=>Number(document.getElementById('number').textContent)>0)
 assert.equal(await p.locator('#touch .held').count(),2)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(()=>document.querySelectorAll('#touch .held').length===0)
 console.log('Multi-touch verified')
 await p.setViewportSize({width:390,height:844})
 await p.locator('#rotate').waitFor()
 const frozen=await p.locator('#timer').textContent()
 await p.waitForTimeout(1200)
 assert.equal(await p.locator('#timer').textContent(),frozen)
 await p.setViewportSize({width:844,height:390})
 await p.tap('#pause')
 await context.setOffline(true)
 await p.reload()
 await p.locator('#hud').waitFor()
 assert.equal(await p.locator('#street').textContent(),'Fleminggatan')
 assert.deepEqual(errors,[])
 console.log('Reloaded offline')
}finally{await browser.close();await server.close()}
