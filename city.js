export const {sin,cos,hypot,atan2,PI,min,max,abs,round,floor}=Math
export const clamp=(n,l,h)=>max(l,min(h,n)), rng=k=>{let s=(k*1234567)|0;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export const starts=[
 ['Linnégatan','Östermalm',1209,-469],
 ['Sveavägen','Norrmalm',-112,-580],
 ['Strandvägen','Östermalm',1540,12],
 ['Skeppsbron','Gamla stan',655,780],
 ['Hornsgatan','Södermalm',-1432,1799],
 ['Odengatan','Vasastan',-1188,-990],
 ['Fleminggatan','Kungsholmen',-1306,-154],
 ['Djurgårdsvägen','Djurgården',2110,534],
 ['Södra Blasieholmshamnen','Blasieholmen',870,390],
 ['Valhallavägen','Gärdet',1623,-1023],
 ['Söder Mälarstrand','Södermalm',-1500,1341],
 ['Långholmsgatan','Hornstull',-1828,1716]
]
export function district(x,z){
 let best=Infinity,res=''
 for(let [,name,X,Z] of starts){
  let d=hypot(X-x,Z-z)
  if(d<best){best=d;res=name}
 }
 if(z>1450 && x>-1500)return 'Södermalm'
 if(z>505&&z<1230&&x>30&&x<730)return 'Gamla stan'
 if(z<-1120&&x<0)return 'Vasastan'
 if(x>420&&z<100&&x<1540)return 'Östermalm'
 return res
}
export function line(g,p,closed=false){
 g.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
 if(closed)g.closePath()
}
export function path(g,p){g.beginPath();for(let r of p)line(g,r,true);g.fill('evenodd')}
export function place(seg,t,off=0){return {x:seg.x+sin(seg.a)*t+cos(seg.a)*off,z:seg.z-cos(seg.a)*t+sin(seg.a)*off,a:seg.a}}
export function near(s,x,z){
 let t=clamp((x-s.x)*sin(s.a)-(z-s.z)*cos(s.a),0,s.len),p=place(s,t)
 return {...p,d:hypot(x-p.x,z-p.z),side:(x-p.x)*cos(s.a)+(z-p.z)*sin(s.a),s,t}
}
export const lane=s=>s.one? (s.lanes-1)*1.6 : (s.width-3.45)*.5
export const phase=(m,time)=>{let b=(time+m.phase)%22;return b<10?2:b<12?1:b<21?0:3}
export const TILE=100
export function prepare(data){
 const cells=new Map(),segments=[],signs=[],streets=new Map(),junctions=new Map()
 function cell(i,j){
  let k=i+','+j
  if(!cells.has(k))cells.set(k,{i,j,buildings:[],segments:[],roads:[],parks:[],water:[],trees:[],marks:[],signs:[],props:[]})
  return cells.get(k)
 }
 const at=(x,z)=>cell(floor(x/TILE),floor(z/TILE))
 function fill(key,obj,p,pad=0){
  let x=1e6,z=1e6,X=-1e6,Z=-1e6
  for(let i=0;i<p.length;i+=2){x=min(x,p[i]);X=max(X,p[i]);z=min(z,p[i+1]);Z=max(Z,p[i+1])}
  for(let i=floor((x-pad)/TILE);i<=floor((X+pad)/TILE);i++)for(let j=floor((z-pad)/TILE);j<=floor((Z+pad)/TILE);j++)cell(i,j)[key].push(obj)
 }
 for(let key of ['parks','water'])for(let poly of data[key])fill(key,poly,poly[0])
 for(let [p,h,church] of data.b){
  if(p.length<6)continue
  let r=rng(p[0]+p[1]*3),height=h||floor(4+r()*3)*3.35
  fill('buildings',{p,h:height,id:floor(r()*12),church},p,24)
 }
 for(let [p,name,k,one,lanes,speed,marks,tunnel,bridge,circle] of data.roads){
  let width=lanes*3.25+(one?.85:.65)
  if(k===8)width=one?3.5:4.7
  if(k===7)width=4.8
  let road={p,name,k,one,lanes,speed,width,tunnel,bridge,circle,segs:[]}
  if(name&&!tunnel){
   if(!streets.has(name))streets.set(name,[])
   streets.get(name).push(road)
  }
  fill('roads',road,p,13)
  let length=0
  for(let i=0;i<p.length-2;i+=2){
   let [x,z,X,Z]=p.slice(i,i+4),len=hypot(X-x,Z-z),a=atan2(X-x,z-Z)
   const s={x,z,X,Z,len,a,one,width,name,speed,lanes,k,road,dist:length,index:i/2}
   length+=len
   for(let p of [x+','+z,X+','+Z])junctions.set(p,(junctions.get(p)||0)+1)
   segments.push(s);road.segs.push(s)
   fill('segments',s,[x,z,X,Z],22)
  }
  road.len=length;road.marks=marks
 }
 function closest(x,z,a,includeTunnel=false){
  let best=1e6,f=null
  for(let s of at(x,z).segments){
   if(!s.len||(!includeTunnel&&s.road.tunnel))continue
   let n=near(s,x,z),d=n.d-s.width*.27+(a==null?0:2*(1-abs(cos(s.a-a))))+(s.k==8?.75:0)
   if(d<best){best=d;f=n}
  }
  return f
 }
 function addSign(p,type,s,dir=1,advance=0,offset=.58){
  let a=s.a+(dir<0?PI:0),off=s.width/2+offset
  let sign={x:p.x+cos(a)*off+sin(a)*advance,z:p.z+sin(a)*off-cos(a)*advance,a,type,s,px:p.x,pz:p.z,phase:abs(cos(a))>.71?0:11}
  at(sign.x,sign.z).signs.push(sign);signs.push(sign)
 }
 let seen=new Set()
 for(let s of segments){
  let r=s.road
  if(r.tunnel)continue
  if(!s.index){
   for(let [i,type,dir] of r.marks){
    let seg=r.segs[min(i,r.segs.length-1)],p={x:r.p[i*2],z:r.p[i*2+1]}
    let key=type+p.x+','+p.z
    if(seen.has(key)||type=='speed_camera')continue
    seen.add(key)
    let sig=type=='traffic_signals',zebra=type=='crossing'
    fill('marks',{...p,s:seg,type},[p.x,p.z],15)
    if(!dir&&!zebra&&!sig)dir=i>r.segs.length/2?1:-1
    if(!dir||dir>0){
     addSign(p,type,seg,1,zebra?-1.7:0)
     if(zebra&&((Math.floor(p.x*3)%4==0)||hypot(p.x+1316.6,p.z+157.2)<.3)){
      const mark=signs.at(-1);mark.walker=true
      at(p.x,p.z).props.push({x:p.x,z:p.z,type:'walker',mark})
     }
    }
    if((!dir&&!s.one)||dir<0)addSign(p,type,seg,-1,zebra?-1.7:0)
   }
   if(s.one && r.len>20 && s.k>=4 && !s.road.circle){
    let e=r.segs.at(-1)
    if(junctions.get(e.X+','+e.Z)>2&&!at(e.X,e.Z).segments.some(o=>o.x==e.X&&o.z==e.Z&&o.name==e.name&&cos(o.a-e.a)>.7))addSign({x:e.X,z:e.Z},'entry',e,-1,5)
   }
   if(r.circle)addSign(s,'circle',s)
  }
  if(s.len<14||s.k<2||s.k>=7||r.bridge)continue
  let random=rng(s.x*23+s.z)
  if(s.speed>0&&s.len>50){
   addSign(place(s,12),s.speed,s)
   if(!s.one)addSign(place(s,s.len-12),s.speed,s,-1)
  }
  for(let t=10;t<s.len-5;t+=27){
   let p=place(s,t,(s.width*.5+1.25)*(s.one?1:random()<.45?-1:1))
   at(p.x,p.z).props.push({...p,type:'lamp'})
  }
  for(let side of [-1,1]){
   if(s.one&&side==-1)continue
   for(let t=17;t<s.len-9;t+=7.8){
    let p=place(s,t,side*(s.width*.5+1.28))
    if(random()<.37&&s.k>3){
     at(p.x,p.z).props.push({...p,a:s.a+(side<0?PI:0),type:'car',id:floor(random()*7)})
    }else if(random()<.14){
     let q=place(s,t,side*(s.width*.5+2.55))
     at(q.x,q.z).props.push({...q,type:'person',id:floor(random()*6)})
    }
   }
  }
 }
 for(let [x,z] of data.trees){
  let n=closest(x,z)
  if(!n||n.d>n.s.width*.5+.35)fill('trees',{x,z,h:8+rng(x+z)()*6},[x,z],12)
 }
 for(let [x,z] of data.bus){
  let n=closest(x,z)
  if(n&&n.d<12)addSign(n,'bus',n.s,n.side>0?1:-1)
 }
 return {data,at,cell,segments,streets,closest,signs}
}
