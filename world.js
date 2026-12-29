import {person,pedestrian} from './walker.js'
import * as T from 'three'
import {TILE,PI,cos,sin,abs,rng,hypot,floor,max,min,round,phase} from './city.js'
import {tree,sky,signArt,facade,canvas,texture} from './art.js'
import {vehicle} from './vehicle.js'
import {ground} from './ground.js'
const basic=(params={})=>new T.MeshBasicMaterial({side:T.DoubleSide,...params})
function batch(material){
 let p=[],u=[],c=[],id=[]
 return {quad(a,b,d,e,color='#ffffff',U=1,V=1){
  let i=p.length/3,cl=new T.Color(color)
  p.push(...a,...b,...d,...e);u.push(0,0,U,0,U,V,0,V)
  for(let k=0;k<4;k++)c.push(cl.r,cl.g,cl.b)
  id.push(i,i+1,i+2,i,i+2,i+3)
 },mesh(){
  if(!id.length)return null
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id)
  let m=new T.Mesh(g,material);m.userData.batched=true;return m
 }}
}
export function createWorld(city,dom){
 const renderer=new T.WebGLRenderer({canvas:dom,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.075,650)
 const mobile=matchMedia('(pointer:coarse)').matches
 let low=false
 function resize(){
  let w=innerWidth,h=innerHeight
  renderer.setPixelRatio(min(devicePixelRatio,mobile?1.5:1.65,Math.sqrt((low?445000:mobile?900000:2350000)/(w*h))))
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?74:58;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',resize)
 scene.background=new T.Color('#d6e5ec')
 scene.fog=new T.FogExp2('#ccdeea',.006)
 let dome=new T.Mesh(new T.SphereGeometry(490,64,32),basic({map:sky(),fog:false}))
 dome.scale.y=1.15;dome.material.map.repeat.y=2;dome.material.map.offset.y=-.81
 scene.add(dome)
 scene.add(new T.HemisphereLight(0xfffaff,0xb1b5c8,1.9))
 let sun=new T.DirectionalLight(0xffefcf,2.13)
 sun.position.set(-5.2,10,-2.4);scene.add(sun)
 const hero=vehicle(0,true),cars=Array.from({length:7},(_,i)=>vehicle(i))
 const fleet=[]
 scene.add(hero)
 const plain=basic({vertexColors:true}),facades=Array.from({length:12},(_,i)=>basic({vertexColors:true,map:facade(i)}))
 const trees=[0,1,2].map(i=>basic({map:tree(i),alphaTest:.42,vertexColors:true}))
 const signMats={},bulbs=['#f92924','#ffbc0d','#13ec8f','#272934'].map(color=>basic({color}))
 const lampGeo=new T.SphereGeometry(.128,10,7),flat=new T.PlaneGeometry(TILE,TILE),tiles=new Map()
 const groupAt=(x,z,c)=>floor(x/TILE)==c.i&&floor(z/TILE)==c.j
 function makeTile(c,hd){
  let group=new T.Group(),batches=new Map(),lights=[],walkers=[]
  function B(m=plain){if(!batches.has(m))batches.set(m,batch(m));return batches.get(m)}
  const base=new T.Mesh(flat,basic({map:ground(c,hd)}))
  base.rotation.x=-PI/2;base.position.set((c.i+.5)*TILE,0,(c.j+.5)*TILE);group.add(base)
  function panel(x,y,z,a,w,h,col,mat=plain){
   let X=cos(a)*w*.5,Z=sin(a)*w*.5
   B(mat).quad([x-X,y,z-Z],[x+X,y,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z],col)
  }
  function pole(x,z,h,w=.07,color='#626a72',y=0){
   panel(x,y,z,0,w,h,color);panel(x,y,z,PI/2,w,h,color)
  }
  for(let b of c.buildings){
   let {p,h,id,church}=b
   if(!groupAt(p[0],p[1],c))continue
   let x=0,z=0
   for(let j=0;j<p.length;j+=2){x+=p[j];z+=p[j+1]}
   x*=2/p.length;z*=2/p.length
   let roof=['#525864','#773f37','#475958','#584d47','#936154'][id%5]
   for(let i=0;i<p.length;i+=2){
    let j=(i+2)%p.length,X=p[i],Z=p[i+1],A=p[j],D=p[j+1],w=hypot(X-A,Z-D)
    if(w<.1)continue
    let l=((A-X)*2.4-(D-Z)*5.2)/w
    let shade=l>0?'#fff9ee':l<-3?'#acbcda':'#c3cadd'
    let top=[A,h,D],left=[X,h,Z]
    let count=max(1,round(w/12))
    for(let n=0;n<count;n++){
     let x0=X+(A-X)*n/count,z0=Z+(D-Z)*n/count,x1=X+(A-X)*(n+1)/count,z1=Z+(D-Z)*(n+1)/count
     B(facades[(id+3*floor(n/2))%facades.length]).quad([x0,-.12,z0],[x1,-.12,z1],[x1,h,z1],[x0,h,z0],shade,1,max(1,round(h/21)))
    }
    B().quad(left,top,[A*.8+x*.2,h+2.3,D*.8+z*.2],[X*.8+x*.2,h+2.3,Z*.8+z*.2],roof)
    B().quad([X*.8+x*.2,h+2.3,Z*.8+z*.2],[A*.8+x*.2,h+2.3,D*.8+z*.2],[x,h+2.3,z],[x,h+2.3,z],roof)
    if(hd&&w>7){
     let dx=(A-X)/w,dz=(D-Z)/w
     for(let q=3;q<w-1;q+=5){
      let xx=X+dx*q,zz=Z+dz*q
      panel(xx*.96+x*.04,h+.2,zz*.96+z*.04,Math.atan2(dz,dx),1.5,1.35,'#454346')
      panel(xx*.96+x*.04+dz*.05,h+.28,zz*.96+z*.04-dx*.05,Math.atan2(dz,dx),.99,1,'#a1aeb7')
     }
    }
   }
   if(church){
    for(let i=0;i<8;i++){
     let a=i*PI/4,v=a+PI/4
     B().quad([x+5*cos(a),h,z+5*sin(a)],[x+5*cos(v),h,z+5*sin(v)],[x,h+32,z],[x,h+32,z],i<4?'#37.95':'#56887e')
    }
   }
  }
  for(let {x,z,h} of c.trees){
   if(!groupAt(x,z,c))continue
   let t=trees[floor(rng(z*x)()*3)]
   for(let a of [0,PI/2])panel(x,-.06,z,a,h*.93,h,'white',t)
  }
  for(let s of c.signs){
   let {x,z,type,a}=s
   pole(x,z,1.97,.079,'#545d68');pole(x,z,.35,.143,'#484e52')
   if(type=='traffic_signals'){
    panel(x,1.9,z,a,.5,1.29,'#151921');panel(x,1.98,z,a+PI/2,.27,1.18,'#25282d')
    for(let i=0;i<3;i++){
     let mesh=new T.Mesh(lampGeo,bulbs[3])
     mesh.position.set(x-sin(a)*.1,2.94-i*.39,z+cos(a)*.1)
     lights.push({mesh,i,s});group.add(mesh)
    }
   }else{
    if(!signMats[type])signMats[type]=basic({map:signArt(type),alphaTest:.48,vertexColors:true,side:T.FrontSide})
    let mat=signMats[type],w=type=='crossing'?.88:.94
    panel(x,1.95,z,a,w,w,'white',mat)
    panel(x+sin(a)*.018,1.95,z-cos(a)*.018,a+PI,w,w,'#82878c',mat)
   }
  }
  for(let {x,z,a,type,id,mark} of c.props){
   if(type=='walker'&&hd){
    let model=person(walkers.length)
    group.add(model);walkers.push({mark,model});continue
   }
   if(!hd&&type!='lamp')continue
   if(type=='lamp'){
    pole(x,z,7.36,.117);pole(x,z,1.2,.19,'#41474c')
    panel(x-cos(a)*.68,7.22,z-sin(a)*.68,a,1.5,.104,'#565e66')
    panel(x-cos(a)*1.48,7.12,z-sin(a)*1.48,a,.79,.19,'#3b434e')
    panel(x-cos(a)*1.48,7.1,z-sin(a)*1.48,a,.6,.055,'#fff6d8')
   }else if(type=='car'){
    let car=cars[id].clone()
    car.position.set(x,0,z);car.rotation.y=-a;group.add(car)
   }else{
    let col=['#9c5341','#224769','#314542','#d2a56d','#3a2f34','#212533'][id]
    for(let i of [-1,1])pole(x+i*.097,z,.87,.13,'#273042')
    pole(x,z,.68,.44,col,.81);pole(x,z,.24,.21,'#be886e',1.49);pole(x,z,.084,.23,'#553c2b',1.69)
   }
  }
  for(let b of batches.values()){let m=b.mesh();if(m)group.add(m)}
  scene.add(group)
  return {group,lights,walkers,hd,dispose(){
   scene.remove(group);group.children.forEach(m=>{if(m.userData.batched)m.geometry.dispose()})
   base.material.map.dispose();base.material.dispose()
  }}
 }
 let last='',yaw=0,slow=0
 function render(state,dt){
  if(state.running&&!low){
   slow+=dt>.065?1:-.2;slow=max(0,slow)
   if(slow>=5){
    renderer.setPixelRatio(min(1,Math.sqrt(445000/(innerWidth*innerHeight))));low=true
   }
  }
  let {x,z,a,cam,elapsed,look}=state,i=floor(x/TILE),j=floor(z/TILE)
  if(last!=i+','+j||state.teleport){
   const keep=new Set()
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
    let k=(i+u)+','+(j+v),hd=abs(u)<=1&&abs(v)<=1
    keep.add(k)
    if(!tiles.has(k)||hd&&!tiles.get(k).hd){
     tiles.get(k)?.dispose();tiles.set(k,makeTile(city.cell(i+u,j+v),hd))
    }
   }
   for(let [k,t] of tiles)if(!keep.has(k)){t.dispose();tiles.delete(k)}
   last=i+','+j
  }
  for(let tile of tiles.values())for(let {mark,model} of tile.walkers){
   const w=pedestrian(mark,elapsed)
   model.visible=w.visible&&hypot(w.x-x,w.z-z)<68
   if(model.visible){model.position.set(w.x,0,w.z);model.rotation.y=-w.a;model.walk(w.step)}
  }
  for(let tile of tiles.values())for(let {mesh,i,s} of tile.lights){
   let k=phase(s,elapsed);mesh.material=bulbs[k==i||k==3&&i<2?i:3]
  }
  for(let i=0;i<Math.max(fleet.length,state.traffic.length);i++){let b=state.traffic[i];if(!fleet[i]){fleet[i]=cars[b.id].clone();scene.add(fleet[i])}let obj=fleet[i];obj.visible=!!b;if(b){obj.position.set(b.x,0,b.z);obj.rotation.y=-b.a}}
  dom.classList.toggle('hood',cam==1&&abs(look)<.3);hero.visible=cam!=1;hero.position.set(x,0,z);hero.rotation.y=-a
  hero.userData.led.color.set(state.brake?'#ff8b67':'#ff2038')
  hero.userData.blink.forEach((m,i)=>m.color.set(state.signal==i*2-1&&elapsed%.8<.42?'#ffc321':'#631121'))
  let diff=Math.atan2(sin(a-yaw),cos(a-yaw))
  yaw=state.teleport||cam==1?a:yaw+diff*min(1,dt*9);state.teleport=false
  let angle=yaw+look,dist=cam==1?-.22:cam==2?10:innerHeight>innerWidth?9.5:7.9
  let height=cam==1?1.39:cam==2?8:3.55,pitch=cam==1?.04:cam==2?.505:.176
  camera.position.set(x-sin(angle)*dist-(cam==1?.31*cos(a):0),height,z+cos(angle)*dist-(cam==1?.31*sin(a):0))
  camera.rotation.order='YXZ';camera.rotation.set(-pitch,-angle,0)
  dome.position.copy(camera.position)
  renderer.render(scene,camera)
 }
 return {render,scene}
}
