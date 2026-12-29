import {abs,clamp,cos,max,min,sin} from './city.js'

const wheelbase=2.72 // m
const maxAngle=34*Math.PI/180
const approach=(v,target,delta)=>v+clamp(target-v,-delta,delta)

// A small dead zone filters tremor. Keep enough travel for fine corrections.
export function thumbSteer(dx,travel){
 const t=clamp((abs(dx)-2)/(travel-2),0,1)
 return Math.sign(dx)*t*(.33+.67*t)
}

export function toggleCruise(g){
 if(g.cruise){g.cruise=0;return}
 if(g.v*3.6<10||g.brake)return
 g.cruise=Math.min(Math.round(g.v*3.6),g.assist&&g.limit>0?g.limit:112)
}

// Speed in m/s except for posted and selected speeds (km/h).
export function advance(g,dt){
 const key=(a,b)=>g.keys.has(a)||g.keys.has(b)
 const gas=key('KeyW','ArrowUp'),back=key('KeyS','ArrowDown'),stop=g.keys.has('Space')
 const speed=abs(g.v),prior=g.v
 g.brake=stop||(back&&prior>0)||(gas&&prior<0)
 if(back||stop||prior<=0)g.cruise=0
 const limit=g.assist&&g.limit>0?g.limit/3.6:31
 if(g.cruise&&g.assist&&g.limit>0)g.cruise=min(g.cruise,g.limit)

 if(g.brake){
  g.throttle=0
  g.v=Math.sign(prior)*max(0,speed-dt*(stop?8.2:5.5))
 }else if(back){
  g.throttle=0
  g.v=max(-3.3,prior-1.6*dt)
 }else if(gas||g.cruise){
  // Ease off in the last few km/h, never jump when the posted limit drops.
  const target=g.cruise?g.cruise/3.6:limit
  const gap=target-prior
  const accel=min(g.cruise?1.25:max(1,3.55-speed*.115),max(.3,gap*1.6))
  g.throttle=approach(g.throttle, gap>0?accel:0,dt*11)
  g.v=gap>=0?min(target,prior+g.throttle*dt):max(target,prior-1.65*dt)
 }else{
  g.throttle=0
  const drag=.26+.00135*speed*speed+(speed<2?.55:0)
  g.v=Math.sign(prior)*max(0,speed-drag*dt)
 }

 const digital=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
 g.keySteer=approach(g.keySteer,digital,dt*(digital?1.85:5))
 const input=g.wheel??(g.keySteer*(.32+.68*abs(g.keySteer)))
 // Return toward centre smoothly. A larger input is needed at higher speeds.
 const rate=input===0?10+min(6,speed*.5):13
 g.steer+=(input-g.steer)*(1-Math.exp(-rate*dt))
 if(abs(g.steer)<.0001&&!input)g.steer=0
 // Kinematic bicycle at the centre of the car. Limit lateral acceleration
 // at high speed while retaining full steering lock in tight city turns.
 const v=(prior+g.v)/2
 const lock=min(maxAngle,Math.atan(5.5*wheelbase/max(1,v*v)))
 const slope=Math.tan(lock*g.steer)
 const slip=Math.atan(.5*slope)
 const motion=v*dt
 const yaw=motion*cos(slip)*slope/wheelbase
 const heading=g.a+slip+yaw*.5
 return {motion,x:g.x+sin(heading)*motion,z:g.z-cos(heading)*motion,a:g.a+yaw}
}
