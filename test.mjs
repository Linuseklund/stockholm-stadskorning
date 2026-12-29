import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {prepare,starts} from './city.js'
import {findStart,createDrive} from './drive.js'
const city=prepare(JSON.parse(fs.readFileSync('public/city.json')))
function simulate(d,time,...keys){
 d.g.keys=new Set(keys);d.g.running=true
 for(let i=0;i<Math.round(time*50);i++)d.tick(.02)
}
function road(code,one=0){
 const world=prepare({water:[],parks:[],b:[],bus:[],trees:[],roads:[[[0,30,0,0,0,-80],'Testgatan',6,one,2,40,code?[[1,code,1]]:[],0,0,0]]})
 for(let z=-2;z<=1;z++)world.cell(0,z).props=[]
 let d=createDrive(world,()=>{})
 d.teleport({s:world.segments[0],t:17})
 return d
}
test('Startplatserna har körbar gata och hastighet',()=>{
 for(let item of starts){
  const n=findStart(city,item)
  assert.equal(n.s.name,item[0]);assert.ok(n.s.speed>0&&!n.s.road.tunnel)
 }
 assert.ok(city.streets.size>1700)
})
test('Fleminggatan ger väjningsanmärkning och en enda hastighetsanmärkning',()=>{
 let d=createDrive(city,()=>{})
 d.teleport(findStart(city,starts[6]))
 simulate(d,5,'KeyW')
 assert.deepEqual(d.g.events.map(e=>e.title),['Hastighetsöverträdelse','Missad väjningsplikt'])
 assert.ok(d.g.events.every(e=>e.street=='Fleminggatan'))
 simulate(d,2,'Space');assert.equal(d.g.v,0)
})
test('Stopp för gående ger ingen anmärkning',()=>{
 let d=createDrive(city,()=>{});d.teleport(findStart(city,starts[6]))
 simulate(d,8,'Space');simulate(d,2.7,'ArrowUp')
 assert.ok(d.g.metres>11);assert.deepEqual(d.g.events,[])
})
test('Trafiksignaler skiljer mellan rött och grönt',()=>{
 let red=road('traffic_signals');red.g.elapsed=11
 simulate(red,3,'KeyW');assert.equal(red.g.events[0].title,'Rött ljus')
 let green=road('traffic_signals')
 simulate(green,3,'KeyW');assert.deepEqual(green.g.events,[])
})
test('Stopplikt kräver fullständigt stopp före linjen',()=>{
 let d=road('stop')
 simulate(d,3,'KeyW');assert.equal(d.g.events[0].title,'Missad stopplikt')
 d=road('stop');simulate(d,1.9,'KeyW');simulate(d,1,'Space');simulate(d,2,'KeyW')
 assert.ok(d.g.metres>13);assert.deepEqual(d.g.events,[])
})
test('Fel färdriktning, återställning och ny körning',()=>{
 let d=road(null,1);d.g.a+=Math.PI;simulate(d,1.6,'KeyW')
 assert.equal(d.g.events[0].title,'Mot enkelriktat')
 d.reset();assert.equal(d.g.a,0);assert.equal(d.g.v,0);assert.equal(d.g.events.length,1)
 d.restart();assert.deepEqual(d.g.events,[]);assert.equal(d.g.metres,0)
})
test('Styrning, blinkers och backning',()=>{
 let d=road();d.blink(1)
 simulate(d,.8,'KeyW','KeyD');assert.ok(d.g.a>0);assert.equal(d.g.signal,1)
 simulate(d,2,'KeyS');assert.ok(d.g.v<0)
})
