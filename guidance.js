import {abs,clamp,cos,lane,max,min,near,place,sin} from './city.js'

// Look for a continuation through a shared map node. Leave turns and forks
// to the driver. Never follow a one-way street backwards or jump to a
// parallel street just because its centre line is closer.
function continuation(city,s,dir){
 const x=dir>0?s.X:s.x,z=dir>0?s.Z:s.z
 let best=null,score=-Infinity,second=-Infinity
 for(const q of city.at(x,z).segments){
  if(q===s||!q.len||q.road.tunnel)continue
  const forward=q.x===x&&q.z===z
  if(!forward&&(q.one||q.X!==x||q.Z!==z))continue
  const next=forward?1:-1
  const alignment=dir*next*cos(q.a-s.a)
  if(alignment<.88)continue
  const rank=alignment+(s.road===q.road?.14:s.name&&s.name===q.name?.08:0)
  if(rank>score){
   second=score;score=rank;best={s:q,dir:next}
  }else second=max(second,rank)
 }
 return score-second>.025?best:null
}

const lastLane=s=>max(0,(s.one?s.lanes:Math.floor(s.lanes/2))-1)

export function course(city,g){
 const reach=clamp(4+g.v*.54,5,12)
 let current=null,best=Infinity
 for(const s of city.at(g.x,g.z).segments){
  if(!s.len||s.road.tunnel)continue
  const alignment=cos(g.a-s.a),dir=alignment<0?-1:1
  if(abs(alignment)<.86||(dir<0&&s.one))continue
  const n=near(s,g.x,g.z)
  if(n.d>s.width*.5+.35||(!s.one&&dir*n.side<-.45))continue
  // Keep the nearest legal lane after an intentional lane change.
  const index=clamp(Math.round((lane(s)-n.side*dir)/3.2),0,lastLane(s))
  const p=place(s,n.t,dir*(lane(s)-3.2*index))
  const score=Math.hypot(g.x-p.x,g.z-p.z)+8*(1-abs(alignment))-(s===g.spot.s?.25:0)
  if(score<best){best=score;current={s,dir,index,t:n.t}}
 }
 if(!current)return 0
 let {s,dir,index,t}=current,remaining=reach
 for(let i=0;i<10;i++){
  const available=dir>0?s.len-t:t
  if(available>=remaining)break
  const next=continuation(city,s,dir)
  if(!next)break // Extrapolate straight to the end of the road.
  remaining-=available
  s=next.s;dir=next.dir;t=dir>0?0:s.len
  index=min(index,lastLane(s))
 }
 const p=place(s,t+dir*remaining,dir*(lane(s)-3.2*index))
 const dx=p.x-g.x,dz=p.z-g.z
 const lateral=dx*cos(g.a)+dz*sin(g.a)
 if(abs(lateral)<.012||dx*sin(g.a)-dz*cos(g.a)<reach*.45)return 0
 // Pure pursuit supplies a curvature, never an instantaneous change of
 // position or heading. Keep assistance gentler than manual full lock.
 const cap=min(.14,3.8/max(1,g.v*g.v))
 return clamp(2*lateral/(dx*dx+dz*dz),-cap,cap)
}
