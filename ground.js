import {canvas,texture,grain} from './art.js'
import {path,line,rng,sin,cos,PI,TILE,place} from './city.js'
let asphalt,paving
function patterns(){
 const r=rng(769),a=canvas(256),b=canvas(128)
 a.fillStyle='#67696c';a.fillRect(0,0,256,256);grain(a,36,r)
 b.fillStyle='#a7a5a0';b.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
  b.fillStyle='hsl(39 10% '+(73+r()*7)+'%)';b.fillRect(x,y,7.6,7.6)
 }
 grain(b,16,r)
 asphalt=a.createPattern(a.canvas,'repeat');paving=b.createPattern(b.canvas,'repeat')
}
export function ground(c,detail){
 if(!asphalt)patterns()
 let S=detail?(matchMedia('(pointer:coarse)').matches?1024:2048):384,q=S/TILE,g=canvas(S)
 g.scale(q,q);g.translate(-c.i*TILE,-c.j*TILE)
 function pattern(p){p.setTransform(new DOMMatrix().scale(.068));return p}
 g.fillStyle=detail?pattern(paving):'#bdb9ac';g.fillRect(c.i*TILE,c.j*TILE,TILE,TILE)
 for(let [items,color] of [[c.parks,'#87a352'],[c.water,'#5295bb']]){
  g.fillStyle=color
  for(let poly of items)path(g,poly)
 }
 let roads=c.roads.filter(r=>!r.tunnel)
 function stroke(r,pad,color){
  g.lineWidth=r.width+pad;g.strokeStyle=color;g.beginPath();line(g,r.p);g.stroke()
 }
 g.lineJoin=g.lineCap='round'
 for(let r of roads)stroke(r,r.k>3&&!r.one?3.7:1.55,'#8e8a7f')
 for(let r of roads)stroke(r,r.k>3&&!r.one?3.4:1.25,'#ddd8c9')
 for(let r of roads)stroke(r,r.k>3&&!r.one?3.03:.91,'#46474a')
 for(let r of roads)stroke(r,r.k>3&&!r.one?2.74:.68,detail?pattern(asphalt):'#686a6b')
 g.lineCap='butt'
 for(let s of c.segments){
  if(s.road.tunnel||s.k>=7)continue
  g.save();g.translate(s.x,s.z);g.rotate(s.a)
  function strip(x,w,c){g.fillStyle=c;g.fillRect(x,-s.len,w,s.len)}
  for(let i=0;i<s.lanes;i++){
   let x=(i+.5-s.lanes*.5)*3.25
   for(let j of [-.8,.8])strip(x+j-.25,.5,'#1215210c')
   if(i==0)continue
   g.strokeStyle='#fffcf0';g.lineWidth=.135;g.setLineDash([3,5]);g.lineDashOffset=s.dist%8
   g.beginPath();g.moveTo(x-1.625,0);g.lineTo(x-1.625,-s.len);g.stroke()
  }
  g.setLineDash([])
  if(s.len>15||s.k<4)for(let k of [-1,1]){
   let x=k*(s.width*.5-.12)
   if(s.len>15){g.fillStyle='#fff9e6d9';g.fillRect(x,-s.len+3,.115,s.len-6)}
   if(s.k>3&&!s.one)strip(x+1.12*k,.21,'#24263066')
  }
  g.restore()
 }
 for(let m of c.marks){
  let s=m.s,w=s.width/2
  g.save();g.translate(m.x,m.z);g.rotate(s.a);g.fillStyle='#f9f6eb'
  if(m.type=='crossing'){
   for(let i=-Math.floor(w/.96);i<=Math.floor(w/.96);i++)g.fillRect(i*.96-.24,-1.55,.48,3.1)
  }else if(m.type=='give_way'){
   for(let i=s.one?-w:0;i<w-.5;i+=.75){
    g.beginPath();g.moveTo(i,0);g.lineTo(i+.6,0);g.lineTo(i+.3,.7);g.fill()
   }
  }else g.fillRect(s.one?-w:0,0,s.one?2*w:w,.34)
  g.restore()
 }
 // Project geometry onto the paving in one pass so shadows meet at block corners.
 g.beginPath()
 for(let {p,h} of c.buildings){
  let dx=h*.52,dz=h*.24
  line(g,p,true)
  for(let i=0;i<p.length;i+=2){
   let j=(i+2)%p.length,x=p[i],z=p[i+1],X=p[j],Z=p[j+1]
   if((X-x)*dz-(Z-z)*dx<0)continue
   line(g,[x,z,X,Z,X+dx,Z+dz,x+dx,z+dz],true)
  }
 }
 g.fillStyle='#18294859';g.fill()
 for(let {x,z,h} of c.trees){
  let r=rng(x*z);g.fillStyle='#0f234128'
  for(let i=0;i<28;i++){
   g.beginPath();g.arc(x+(r()-.5)*h*.52+h*.31,z+(r()-.5)*h*.49+h*.15,r()*h*.155,0,2*PI);g.fill()
  }
 }
 if(detail)for(let {x,z} of [...c.signs,...c.props.filter(p=>p.type=='lamp')]){
  g.strokeStyle='#0e1e343d';g.lineWidth=.12;g.beginPath();g.moveTo(x,z);g.lineTo(x+2,z+.96);g.stroke()
 }
 return texture(g)
}
