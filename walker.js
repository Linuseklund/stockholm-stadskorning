import * as T from 'three'
import {PI,abs,hypot,sin,cos,clamp} from './city.js'
const sphere=new T.SphereGeometry(1,10,9)
const mats={}
function bodyPart(parent,x,y,z,w,h,d,color){
 const material=mats[color]??=new T.MeshLambertMaterial({color})
 const m=new T.Mesh(sphere,material)
 m.position.set(x,y,z);m.scale.set(w*.5,h*.5,d*.5);parent.add(m);return m
}
export function person(id){
 const p=new T.Group(),legs=[],arms=[]
 const coat=['#ef973a','#cc4344','#314970','#418c7d'][id%4],jeans='#232b3e',skin=['#cc8764','#ebb998','#ab7457'][id%3]
 bodyPart(p,0,1.14,0,.49,.79,.34,coat)
 bodyPart(p,0,1.43,0,.41,.19,.36,'#373840')
 bodyPart(p,0,1.61,-.024,.255,.316,.261,skin)
 bodyPart(p,0,1.69,.019,.283,.205,.28,'#462f24')
 bodyPart(p,0,1.615,-.151,.053,.058,.068,skin)
 bodyPart(p,0,1.21,.17,.35,.52,.225,'#273341')
 for(let side of [-1,1]){
  const leg=new T.Group(),arm=new T.Group()
  leg.position.set(side*.108,.835,0);arm.position.set(side*.21,1.37,0)
  p.add(leg,arm);legs.push(leg);arms.push(arm)
  bodyPart(leg,0,-.161,0,.185,.58,.21,jeans)
  bodyPart(leg,0,-.565,.021,.148,.49,.161,jeans)
  bodyPart(leg,0,-.777,-.035,.151,.118,.292,'#322c2c')
  bodyPart(leg,0,-.815,-.035,.155,.05,.297,'#deded8')
  bodyPart(arm,0,-.225,0,.122,.587,.171,coat)
  bodyPart(arm,0,-.526,-.025,.091,.156,.101,skin)
 }
 p.walk=t=>{
  let step=sin(t*6.8)*.46
  legs[0].rotation.x=step;legs[1].rotation.x=-step
  arms[0].rotation.x=-step;arms[1].rotation.x=step
  p.position.y=.02-abs(step)*.087
 }
 return p
}
export function pedestrian(m,t){
 const half=m.s.width*.5+.42,period=23+2*half/1.48
 const first=hypot(m.px+1316.6,m.pz+157.2)<.3
 const phase=first?0:abs(Math.round(m.px+m.pz))%23
 const u=(t+phase)%period
 let distance=clamp((u-1)*1.48,0,half*2),cross=half-distance
 return {x:m.px+cos(m.a)*cross,z:m.pz+sin(m.a)*cross,a:m.a-PI/2,cross,step:distance>0&&distance<half*2?u-1:0,active:u<1+2*half/1.48,visible:u<4+2*half/1.48}
}
