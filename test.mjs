import {advance,thumbSteer} from './controls.js'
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
 d.g.assist=false
 simulate(d,5,'KeyW')
 assert.deepEqual(d.g.events.map(e=>e.title),['Hastighetsöverträdelse','Missad väjningsplikt'])
 assert.ok(d.g.events.every(e=>e.street=='Fleminggatan'))
 simulate(d,2,'Space');assert.equal(d.g.v,0)
})
test('Stopp för gående ger ingen anmärkning',()=>{
 let d=createDrive(city,()=>{});d.teleport(findStart(city,starts[6]))
 simulate(d,8,'Space');simulate(d,3,'ArrowUp')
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
 d=road('stop');simulate(d,2.2,'KeyW');simulate(d,1,'Space')
 assert.ok(d.g.metres>8 && d.g.metres<10.85 && d.g.v===0)
 simulate(d,2,'KeyW')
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
test('Gas planar ut mjukt vid känd gräns. Ingen automatisk fartökning vid släpp.',()=>{
 for(const limit of [30,40,50]){
  const g=road().g
  g.limit=limit;g.keys.add('ArrowUp')
  for(let i=0;i<450;i++){
   const prev=g.v
   advance(g,.02)
   assert.ok(g.v>=prev && g.v*3.6<=limit+.001)
  }
  assert.equal(g.v,limit/3.6)
  g.keys.clear()
  for(let i=0;i<50;i++)advance(g,.02)
  assert.ok(g.v*3.6<limit&&g.v*3.6>limit-2)
 }
})
test('Farthållare fungerar utan gas och avbryts med broms, back eller återställning',()=>{
 const d=road(),g=d.g
 d.toggleCruise();assert.equal(g.cruise,0)
 simulate(d,2.4,'KeyW');d.toggleCruise()
 const selected=g.cruise
 assert.equal(selected,25)
 simulate(d,2)
 assert.equal(g.v*3.6,selected)
 simulate(d,.04,'Space')
 assert.ok(g.v*3.6<selected&&g.cruise===0)
 simulate(d,.1);d.toggleCruise();assert.ok(g.cruise)
 simulate(d,.1,'KeyS');assert.equal(g.cruise,0)
 simulate(d,.04);d.toggleCruise();assert.ok(g.cruise)
 d.reset();assert.equal(g.cruise,0)
})
test('Farthållaren sänker farten gradvis och återtar inte högre fart automatiskt',()=>{
 const g=road().g
 g.v=40/3.6;g.cruise=40;g.limit=30
 advance(g,.02)
 assert.ok(g.v*3.6>39&&g.v*3.6<40)
 for(let i=0;i<120;i++)advance(g,.02)
 assert.equal(g.v,30/3.6)
 g.limit=50
 advance(g,.02)
 assert.equal(g.v,30/3.6)
})
test('Tummens rörelse ger finstyrning i mitten, fullt utslag vid kanten och mjuk återgång',()=>{
 const g=road().g
 assert.equal(thumbSteer(2,60),0)
 assert.ok(thumbSteer(20,60)>0&&thumbSteer(20,60)<.21)
 assert.equal(thumbSteer(90,60),1);assert.equal(thumbSteer(-90,60),-1)
 g.wheel=.85;g.v=4
 const turn=advance(g,.02)
 assert.ok(turn.a>0&&g.steer>0&&g.steer<.85)
 g.wheel=null
 for(let i=0;i<55;i++)advance(g,.02)
 assert.equal(g.steer,0)
 g.wheel=1;g.v=-2
 assert.ok(advance(g,.02).a<0)
})
test('Små kursändringar i 40 km/h och val av snäv sväng i låg fart',()=>{
 const g=road().g
 g.v=40/3.6;g.keys.add('KeyD')
 for(let i=0;i<50;i++){
  if(i===10)g.keys.clear()
  Object.assign(g,advance(g,.02))
 }
 assert.ok(g.a>0 && g.a<Math.PI/180)
 g.wheel=1;g.steer=1;g.v=4
 const low=(advance(g,.02).a-g.a)
 g.v=14
 const high=(advance(g,.02).a-g.a)
 assert.ok(low>high&&high>0)
})
