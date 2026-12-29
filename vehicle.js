import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {canvas,texture,gradient} from './art.js'
const paint=['#0c68bf','#d24636','#ebeeee','#253044','#758692','#eee9db','#3f5659']
let shadow,plate,env
export function reflections(){
 let g=canvas(1024,512)
 g.fillStyle=gradient(g,0,512,'#e1f4ff','#82bfee','#deedfa','#172538','#435165','#161924')
 g.fillRect(0,0,1024,512)
 for(let i=0;i<32;i++){
  let h=40+Math.sin(i*1.86)*18
  g.fillStyle=i%2?'#687684':'#9599a0';g.fillRect(i*32,248-h,32,h)
  g.fillStyle='#192e43'
  for(let j=0;j<3;j++)for(let y=253-h;y<244;y+=13)g.fillRect(i*32+j*10+2,y,6,9)
 }
 env=texture(g);env.mapping=T.EquirectangularReflectionMapping
 let a=canvas(256),grad=a.createRadialGradient(128,128,45,128,128,128)
 grad.addColorStop(0,'#090d15ef');grad.addColorStop(.58,'#080e18a5');grad.addColorStop(1,'#0e122000')
 a.fillStyle=grad;a.fillRect(0,0,256,256);shadow=texture(a)
 let p=canvas(512,112);p.fillStyle='#f6f7f5';p.fillRect(0,0,512,112);p.fillStyle='#0947af';p.fillRect(0,0,43,112)
 p.fillStyle='white';p.font='bold 34px sans-serif';p.fillText('S',9,98);p.fillStyle='#ffda47'
 for(let i=0;i<12;i++)p.fillRect(19+Math.sin(i*.524)*14,24+Math.cos(i*.524)*14,4,4)
 p.fillStyle='#15191f';p.font='bold 92px monospace';p.fillText('STH 482',80,88);plate=texture(p)
}
export function vehicle(id=0,hero=false){
 if(!env)reflections()
 const car=new T.Group(),parts=new Map()
 let body=new T.MeshPhongMaterial({color:paint[id],envMap:env,reflectivity:.26,combine:T.MixOperation,shininess:76,specular:0x848991,side:T.DoubleSide,flatShading:true})
 let glass=new T.MeshPhongMaterial({color:'#16212d',envMap:env,reflectivity:.125,combine:T.MixOperation,side:T.DoubleSide})
 let black=new T.MeshLambertMaterial({color:'#141b26'}),tire=new T.MeshLambertMaterial({color:'#161619'}),chrome=new T.MeshPhongMaterial({color:'#d2dbe1',envMap:env,reflectivity:.72,combine:T.MixOperation})
 let light=color=>new T.MeshBasicMaterial({color}),tail=light('#9e1023'),led=light('#ff3540'),white=light('#fff5dc'),blink=[light('#5d1922'),light('#5d1922')]
 car.userData={led,blink}
 function part(geo,m,x=0,y=0,z=0,a=0,b=0,c=0){
  if(!parts.has(m))parts.set(m,[])
  geo.deleteAttribute("uv");geo.rotateX(a);geo.rotateY(b);geo.rotateZ(c);geo.translate(x,y,z);parts.get(m).push(geo)
 }
 function box(m,x,y,z,w,h,d,...rot){part(new T.BoxGeometry(w,h,d),m,x,y,z,...rot)}
 function shell(m,levels){
  function ring([y,w,f,b,c=.16]){
   return [[-w+c,y,f],[w-c,y,f],[w,y,f+c],[w,y,b-c],[w-c,y,b],[-w+c,y,b],[-w,y,b-c],[-w,y,f+c]]
  }
  let points=[],inds=[]
  for(let i=0;i<levels.length;i++){
   points.push(...ring(levels[i]).flat())
   if(i==0)continue
   for(let j=0;j<8;j++){
    let k=i*8+j,n=i*8+(j+1)%8
    inds.push(k-8,k,n,k-8,n,n-8)
   }
  }
  let end=points.length/3-8
  for(let j=1;j<7;j++)inds.push(end,end+j+1,end+j)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(inds);geo.computeVertexNormals();part(geo,m)
 }
 shell(black,[[.14,.86,-2.14,2.1],[.35,.95,-2.23,2.22]])
 shell(body,[[.28,.94,-2.2,2.19],[.48,.976,-2.26,2.25],[.64,.96,-2.25,2.18],[.88,.97,-2.22,2.19],[1.01,.934,-1.47,2.13],[1.06,.92,-1.17,2.09]])
 shell(glass,[[1.04,.92,-1.31,2.105],[1.49,.77,-.51,1.64,.24]])
 shell(body,[[1.49,.79,-.56,1.68],[1.55,.744,-.39,1.54],[1.58,.65,-.25,1.42]])
 box(body,0,1.49,1.69,1.54,.073,.28)
 box(black,0,1.449,1.75,1.46,.036,.16)
 box(led,0,1.437,1.832,.52,.025,.02)
 box(black,0,.33,2.22,1.42,.155,.06)
 box(black,0,.722,2.195,.634,.186,.035)
 box(black,0,.739,-2.23,1.15,.285,.06)
 box(black,0,.402,-2.25,1.62,.166,.03)
 box(chrome,0,.985,2.15,1.53,.022,.03)
 box(black,0,1.072,2.098,.56,.027,.02,0,0,.06)
 if(hero||id>=0){
  let reg=new T.Mesh(new T.PlaneGeometry(.588,.131),new T.MeshBasicMaterial({map:plate}))
  reg.position.set(0,.728,2.218);car.add(reg)
  for(let i=-2;i<=2;i++)box(chrome,i*.094,.917,2.185,.048,.022,.018)
  for(let i=0;i<7;i++)box(black,0,1.09+i*.046,2.059-i*.047,1.24,.004,.009)
 }
 for(let s of [-1,1]){
  box(body,s*.72,1.263,1.877,.166,.643,.058,-.79,0,s*.22)
  box(black,s*.842,1.265,.23,.04,.5,.136,0,0,s*.32)
  box(chrome,s*.93,1.043,.386,.017,.024,3.017)
  box(body,s*.842,1.268,-.826,.056,.936,.078,1.06,0,s*.3)
  box(black,s*.981,1.084,-.788,.21,.045,.112)
  box(body,s*1.064,1.139,-.78,.218,.117,.18)
  box(glass,s*1.064,1.139,-.685,.187,.089,.02)
  box(tail,s*.634,.89,2.19,.47,.153,.064)
  box(tail,s*.919,.89,2.027,.085,.157,.241)
  box(led,s*.644,.928,2.228,.435,.048,.016)
  box(led,s*.704,.844,2.228,.284,.026,.016)
  box(led,s*.843,.889,2.226,.044,.095,.025)
  box(led,s*.922,.926,2.051,.095,.041,.218)
  box(blink[s<0?0:1],s*.643,.884,2.232,.316,.025,.012)
  box(white,s*.71,.813,-2.207,.428,.108,.086)
  box(tail,s*.72,.46,2.257,.248,.041,.024)
  box(chrome,s*.55,.308,2.257,.232,.076,.027)
  box(black,s*.55,.308,2.274,.189,.045,.016)
  for(let z of [-1.4,1.431]){
   part(new T.CylinderGeometry(.351,.351,.257,20),tire,s*.87,.35,z,0,0,Math.PI/2)
   part(new T.CylinderGeometry(.225,.225,.264,16),chrome,s*.876,.35,z,0,0,Math.PI/2)
   if(hero)for(let k=0;k<6;k++)box(black,s*1.011,.35,z,.012,.39,.044,k*Math.PI/6)
  }
 }
 for(let [m,geos] of parts){
  let merged=geos.length==1?geos[0]:mergeGeometries(geos)
  car.add(new T.Mesh(merged,m))
  if(geos.length>1)geos.forEach(g=>g.dispose())
 }
 let sh=new T.Mesh(new T.PlaneGeometry(3.9,6.94),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 sh.rotation.x=-Math.PI/2;sh.position.set(.13,.027,.12);car.add(sh)
 return car
}
