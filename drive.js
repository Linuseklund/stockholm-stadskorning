import {course} from './guidance.js'
import {advance,toggleCruise} from './controls.js'
import {pedestrian} from './walker.js'
import {min,max,sin,cos,abs,hypot,PI,clamp,round,near,place,phase,lane} from './city.js'
const angle=d=>Math.atan2(sin(d),cos(d))
export function findStart(city,[name,,x,z]){
 let best=Infinity,spot
 for(let r of city.streets.get(name)||[])for(let s of r.segs){
  if(s.len<.5)continue
  let n=x==null?{t:s.len/2,d:-Math.min(95,s.len)+(s.k==8?100:0)}:near(s,x,z)
  let score=n.d+max(0,8-s.len)
  if(score<best){best=score;spot=n;spot.s=s}
 }
 return spot
}
export function local(city,x,z,key,r=1){
 let out=[],c=city.at(x,z)
 for(let i=c.i-r;i<=c.i+r;i++)for(let j=c.j-r;j<=c.j+r;j++)out.push(...city.cell(i,j)[key])
 return out
}
export function createDrive(city,notify){
 const g={training:true,assist:true,autoHold:true,elapsed:0,metres:0,events:[],cam:0,signal:0,look:0,keys:new Set(),running:false,traffic:[],v:0}
 let flags={},timers={},passed=new Map(),route=[],lastSafe,turn=0,lastBlink=0,lastSteer=0,overspeed=false
 function teleport(n){
  if(!n)return
  let {s,t}=n
  Object.assign(g,place(s,t,lane(s)),{v:0,steer:0,throttle:0,keySteer:0,wheel:null,stopping:false,cruise:0,preset:0,signal:0,teleport:true,look:0,brake:false,spot:n,limit:s.speed,street:s.name||'Namnlös väg'})
  timers={};flags={};passed.clear();route=[];turn=0;lastBlink=0;lastSteer=g.a;overspeed=false
  g.keys.clear();lastSafe=n;g.traffic=[]
  spawn()
  g.cue=null;signs(n)
 }
 function blink(s){g.signal=g.signal==s?0:s;turn=0;lastBlink=g.elapsed;lastSteer=g.a}
 function fault(code,title,detail,advice=false,cooldown=5){
  if(g.elapsed-(flags[code]??-100)<cooldown)return
  let event={title,detail,advice,street:g.street,time:g.elapsed}
  flags[code]=g.elapsed;g.events.unshift(event);notify(event)
 }
 function sustained(code,cond,dt,sec,...args){
  if(!cond){timers[code]=0;return}
  timers[code]=(timers[code]||0)+dt
  if(timers[code]>sec){timers[code]=-Infinity;fault(code,...args)}
 }
 function spawn(){
  let occupied=new Set(g.traffic.map(t=>t.s.road))
  let segs=[...new Set(local(city,g.x,g.z,'segments'))].filter(s=>!s.road.tunnel&&s.k<7&&s.len>32)
  segs.sort((a,b)=>near(a,g.x,g.z).d-near(b,g.x,g.z).d)
  for(let s of segs){
   if(g.traffic.length>=10)break
   if(occupied.has(s.road))continue
   let t=s.len*.35,p=place(s,t,lane(s))
   let d=hypot(p.x-g.x,p.z-g.z)
   if(d<26||d>140||g.traffic.some(q=>hypot(p.x-q.x,p.z-q.z)<15))continue
   g.traffic.push({...p,s,t,v:5,id:1+g.traffic.length%6});occupied.add(s.road)
  }
 }
 function traffic(dt){
  for(let b of g.traffic){
   let target=min(9,max(3,b.s.speed/3.6-1)),s=b.s
   function avoid(x,z,d,margin=2.2){
    let u=(x-b.x)*sin(b.a)-(z-b.z)*cos(b.a)
    if(u>0&&u<d&&abs((x-b.x)*cos(b.a)+(z-b.z)*sin(b.a))<margin)target=min(target,max(0,(u-5.8)*.72))
   }
   avoid(g.x,g.z,21)
   for(let p of g.traffic)if(p!==b)avoid(p.x,p.z,16)
   for(let p of city.at(b.x,b.z).signs)if(p.walker&&pedestrian(p,g.elapsed).active)avoid(p.px,p.pz,22,p.s.width*.5+.5)
   for(let m of s.road.marks){
    if(m[1]!='traffic_signals'&&m[1]!='stop')continue
    let dist=s.road.segs[m[0]]?.dist??s.road.len
    dist-=s.dist+b.t
    if(dist>1&&dist<17&&phase({phase:abs(cos(s.a))>.71?0:11},g.elapsed)!=2)target=min(target,max(0,(dist-3)*.85))
   }
   b.v+=clamp(target-b.v,-dt*5,dt*2);b.t+=b.v*dt
   for(let i=0;i<8&&b.t>b.s.len;i++){
    s=b.s
    let next=s.road.segs[s.index+1]||city.at(s.X,s.Z).segments.find(q=>q.x==s.X&&q.z==s.Z&&!q.road.tunnel&&cos(q.a-s.a)>.7)
    if(!next){b.finished=true;break}
    b.t-=s.len;b.s=next
   }
   Object.assign(b,place(b.s,b.t,lane(b.s)))
  }
  g.traffic=g.traffic.filter(b=>!b.finished&&hypot(g.x-b.x,g.z-b.z)<174)
  if(g.traffic.length<6&&Math.floor(g.elapsed)!=Math.floor(g.elapsed-dt))spawn()
 }
 function signs(n){
  const previous=g.cue
  g.cue=null;g.hint=''
  let nearest=Infinity
  const nearby=local(city,g.x,g.z,'signs')
  for(let m of nearby){
   let dx=m.px-g.x,dz=m.pz-g.z
   if(abs(dx)>45||abs(dz)>45||cos(g.a-m.a)<.59)continue
   let ahead=dx*sin(m.a)-dz*cos(m.a)-2.15,side=-(dx*cos(m.a)+dz*sin(m.a))
   if(abs(side)>m.s.width/2+.24||(!m.s.one&&side<-.45)||ahead>40||ahead< -4)continue
   if(n.s.name&&m.s.name&&n.s.name!=m.s.name&&abs(cos(m.a-n.a))<.84)continue
   let log=passed.get(m)||{prev:ahead,stopped:false}
   if(ahead>8)log.stopped=false
   if(ahead>=-.22&&ahead<=4&&abs(g.v)<.12)log.stopped=true
   const walker=m.type==='crossing'&&(m.walker?m:nearby.find(v=>v.walker&&v.px===m.px&&v.pz===m.pz))
   const crossing=walker&&pedestrian(walker,g.elapsed).active
   // The cue and the assessment use the same sign, phase and pedestrian.
   // Looking ahead should never mark the driver as stopped or issue a fault.
   if(ahead>=0&&ahead<nearest&&(m===previous||ahead<max(16,g.v*1.6+g.v*g.v/8))&&g.v>=0){
    let hint=''
    if(crossing)hint=g.v>0?'Gående · Lämna företräde':'Vänta på den gående'
    if(m.type==='traffic_signals'){
     const light=phase(m,g.elapsed)
     if(light===0||light===3)hint=g.v>0?'Rött ljus · Stanna före linjen':'Rött ljus · Vänta på grönt'
     if(light===1)hint='Gult · Stanna om du kan göra det säkert'
    }
    if(m.type==='stop')hint=log.stopped?'Kontrollera korsande trafik':'Stopplikt · Stanna helt vid linjen'
    if(m.type==='give_way')hint='Väjningsplikt · Kontrollera trafiken'
    if(hint){g.cue=m;g.hint=hint;nearest=ahead}
   }
   if(log.prev>=0&&ahead<0&&g.v>.1){
    if(m.type=='crossing'){
     if(crossing)fault('pedestrian','Missad väjningsplikt','Lämna företräde åt gående som går ut eller är på väg ut på övergångsstället.')
    }
    if(m.type=='traffic_signals'&&[0,3].includes(phase(m,g.elapsed)))fault('red','Rött ljus','Stanna före stopplinjen och invänta grönt.',false,4)
    if(m.type=='stop'&&!log.stopped)fault('stop','Missad stopplikt','Stanna helt vid stopplinjen innan du kör vidare.')
    if(m.type=='give_way'){
     let conflict=g.traffic.some(b=>abs(sin(b.a-g.a))>.6&&hypot(b.x-m.px,b.z-m.pz)<10)
     if(conflict)fault('yield','Missad väjningsplikt','Sakta in i god tid och lämna korsande trafik företräde.')
     else if(g.v>7)fault('yieldtip','Anpassa farten','Visa tydligt att du kan lämna företräde.',true)
    }
   }
   passed.set(m,{prev:ahead,stopped:log.stopped})
  }
 }
 function tick(dt){
  if(!g.running)return
  g.elapsed+=dt
  const speed=abs(g.v),key=code=>g.keys.has(code)
  const correction=g.training&&g.v>0&&!g.wheel&&!g.keySteer?course(city,g):0
  const {motion,x:X,z:Z,a}=advance(g,dt,correction)
  let look=key('KeyZ')?-1.27:key('KeyX')?1.27:key('KeyB')?PI:0
  g.look+=(look-g.look)*min(1,dt*10)
  let n=city.closest(X,Z,a)
  traffic(dt)
  if(!n||n.d>n.s.width*.5+2.25){
   if(speed>.4)fault('out','Utanför körbanan','Bromsa och styr tillbaka. R placerar bilen på vägen igen.',true)
   g.v=0;g.cruise=0;g.throttle=0;return
  }
  if(speed>.05){
   let crash=false
   for(let b of [...g.traffic,...local(city,g.x,g.z,'props')]){
    if(b.type&&b.type!='car')continue
    let px=b.x-X,pz=b.z-Z
    if(abs(px)>5||abs(pz)>5)continue
    let along=px*sin(b.a)-pz*cos(b.a),across=px*cos(b.a)+pz*sin(b.a)
    if(abs(along)<4.26&&abs(across)<1.85&&motion*(px*sin(g.a)-pz*cos(g.a))>0){crash=true;break}
   }
   if(crash){g.v=0;g.cruise=0;g.throttle=0;fault('collision','Kollision','Håll avstånd och kontrollera utrymmet runt bilen.');return}
  }
  g.x=X;g.z=Z;g.a=a;g.metres+=abs(motion);g.spot=n
  let s=n.s
  g.street=s.name||'Namnlös väg';g.limit=s.speed
  if(n.d<.5*s.width&&n.t>1&&n.t<s.len-1)lastSafe=n
  let kmh=abs(g.v)*3.6,wrong=cos(s.a-g.a)<0,off=n.d>s.width*.5+.17
  if(kmh<=s.speed||s.speed<=0)overspeed=false
  if(!overspeed&&s.speed>0&&round(kmh)>s.speed){
   fault('speed','Hastighetsöverträdelse',round(kmh)+' km/h på en '+s.speed+'-väg. Sänk farten.',false,3);overspeed=true
  }
  sustained('off',off&&kmh>2,dt,.44,'Utanför körfältet','Håll dig på körbanan och se upp för gående.',true)
  sustained('one',s.one&&wrong&&g.v>1&&abs(cos(s.a-g.a))>.72,dt,.65,'Mot enkelriktat','Kontrollera infartsskyltarna. Tryck R för att återgå till rätt riktning.')
  sustained('side',!s.one&&s.k<7&&n.side*(wrong?-1:1)<-.55&&g.v>2&&abs(cos(s.a-g.a))>.88,dt,1.3,'Vänster sida av vägen','Håll till höger när du inte behöver passera ett hinder.',true)
  if(g.signal)turn=max(turn,angle(g.a-lastSteer)*g.signal)
  if(g.v>.02){
   route.push({a:g.a,street:g.street,m:g.metres,signal:g.signal})
   while(route.length&&route[0].m<g.metres-19)route.shift()
   let r=route[0],change=angle(g.a-r.a)
   if(abs(change)>1&&r.street!=g.street){
    if(!route.some(step=>step.signal==Math.sign(change)))fault('blink','Sväng utan blinkers','Ge tecken i god tid innan du svänger.',true)
    route=[]
   }
  }
  if(g.signal&&(turn>.65&&abs(g.steer)<.1||g.elapsed-lastBlink>18))g.signal=0
  signs(n)
 }
 return {g,tick,teleport,blink,toggleCruise:()=>toggleCruise(g),reset(){teleport(lastSafe)},restart(){g.elapsed=0;g.metres=0;g.events=[];g.running=false;teleport(g.spot)}}
}
