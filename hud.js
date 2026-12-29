import {PI,abs,sin,cos,min,max,round,line,path} from './city.js'
import {local} from './drive.js'
export function map(el,city,state,large=false){
 let g=el.getContext('2d'),{width:w,height:h}=el
 let {x,z,a}=state,scale=large?w/8100:1.55
 if(large){x=350;z=-70}
 let source=large?city.data:{}
 if(!large){
  for(let key of ['water','parks','roads','buildings'])source[key]=[...new Set(local(city,x,z,key,2))]
 }
 g.fillStyle='#e3e7e8';g.fillRect(0,0,w,h)
 g.save();g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-x,-z)
 for(let [items,color] of [[source.water,'#84c6ee'],[source.parks,'#a7dca8']]){
  g.fillStyle=color
  for(let poly of items)path(g,poly)
 }
 if(!large){
  g.fillStyle='#d2d9dd'
  for(let b of source.buildings)path(g,[b.p])
 }
 let roads=large?source.roads.map(([p,name,k,,,,,tunnel])=>({p,name,k,tunnel})):source.roads
 g.lineJoin=g.lineCap='round'
 for(let pass of [0,1]){
  g.strokeStyle=pass?'#fff':'#c6cfd3'
  for(let r of roads){
   if(r.tunnel||large&&r.k==8)continue
   g.lineWidth=(large?(r.k<=4?17:8):r.k<=4?9:r.k<8?6:3)+(pass?0:large?3:1.5)
   g.beginPath();line(g,r.p);g.stroke()
  }
 }
 if(!large){
  let used=new Set()
  g.font='600 8.8px "Inter Variable", sans-serif';g.textAlign='center';g.fillStyle='#66707b'
  for(let r of roads){
   if(!r.name||used.has(r.name)||r.len<73||r.k==8)continue
   let s=r.segs.reduce((a,b)=>a.len>b.len?a:b),X=(s.x+s.X)/2,Z=(s.z+s.Z)/2
   if(abs(X-x)>158||abs(Z-z)>117)continue
   g.save();g.translate(X,Z);g.rotate(s.a+(sin(s.a)>0?-PI/2:PI/2));g.fillText(r.name,0,-8);g.restore();used.add(r.name)
  }
 }else{
  g.font='bold 147px Arial';g.textAlign='center';g.fillStyle='#335162'
  for(let [name,X,Z] of [['Södermalm',20,2060],['Gamla stan',320,840],['Norrmalm',-35,-450],['Östermalm',1230,-790],['Kungsholmen',-2210,-150],['Vasastan',-880,-1490],['Djurgården',2510,940],['Gärdet',2510,-1420]])g.fillText(name,X,Z)
 }
 g.restore()
 g.save();g.translate(w/2+(state.x-x)*scale,h/2+(state.z-z)*scale);g.rotate(a)
 g.fillStyle='#3785ff36';g.beginPath();g.arc(0,0,large?38:45,0,PI*2);g.fill()
 g.lineJoin='round';g.lineWidth=5;g.strokeStyle='white';g.fillStyle='#176cef'
 g.shadowColor='#17253577';g.shadowBlur=6;g.beginPath();line(g,[0,-32,23,22,0,13,-23,22],true);g.stroke();g.fill();g.restore()
}
export function dial(el,v){
 const g=el.getContext('2d'),radius=210,start=PI*.77,end=PI*2.23,a=start+(end-start)*min(1,v/120)
 g.clearRect(0,0,460,460);g.save();g.translate(230,230)
 g.lineCap='round'
 function arc(color,angle){g.beginPath();g.lineWidth=9;g.strokeStyle=color;g.arc(0,0,radius,start,angle);g.stroke()}
 arc('#ffffff36',end);arc('#5ff0bd',max(start+.025,a))
 g.textAlign='center';g.textBaseline='middle';g.font='600 23px "Inter Variable",sans-serif'
 for(let i=0;i<=60;i++){
  let b=start+(end-start)*i/60,l=i%5?188:179
  g.strokeStyle=i%5?'#b4beca99':'#edf5ff';g.lineWidth=i%5?2.2:4.7
  g.beginPath();g.moveTo(cos(b)*197,sin(b)*197);g.lineTo(cos(b)*l,sin(b)*l);g.stroke()
  if(i%10==0){g.fillStyle='#d1dae4';g.fillText(i*2,cos(b)*150,sin(b)*150)}
 }
 g.rotate(a);g.fillStyle='#61f3c1';g.beginPath();line(g,[216,-7,154,0,216,7],true);g.fill();g.restore()
}
