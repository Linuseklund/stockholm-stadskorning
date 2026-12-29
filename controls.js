import {abs,clamp,cos,max,min,sin} from './city.js'

const wheelbase=2.72 // m
const maxAngle=34*Math.PI/180
const approach=(v,target,delta)=>v+clamp(target-v,-delta,delta)

// A small dead zone filters tremor. Keep enough travel for fine corrections.
export function thumbSteer(dx,travel){
 const t=clamp((abs(dx)-2)/(travel-2),0,1)
 return Math.sign(dx)*t*(.33+.67*t)
}

const maxCruise=g=>g.assist&&g.limit>0?min(110,g.limit):110
const requestedSpeed=g=>g.v*3.6>=5?Math.round(g.v*3.6):g.limit>0?g.limit:10
const braking=g=>g.keys.has('Space')||g.keys.has('KeyS')||g.keys.has('ArrowDown')

export function selectedSpeed(g){
 return min(g.cruise||g.preset||requestedSpeed(g),maxCruise(g))
}

// Pick a speed without moving until the driver explicitly presses Kör.
// While cruise is active, step to the next round 5 km/h in either direction.
export function adjustSpeed(g,direction){
 const v=selectedSpeed(g)
 const next=direction>0?Math.floor(v/5)*5+5:Math.ceil(v/5)*5-5
 const target=min(maxCruise(g),max(5,next))
 if(g.cruise)g.cruise=target
 else g.preset=target
}

export function toggleCruise(g){
 if(g.cruise){g.cruise=0;return}
 if(g.v<0||braking(g))return
 g.stopping=false
 g.cruise=selectedSpeed(g)
 g.preset=0
 g.running=true
}

// Only a deliberate pedal release should latch speed. Interrupted touches,
// blur, opening a menu or changing orientation must never engage cruise.
export function releaseGas(g){
 if(!g.autoHold||g.cruise||g.v*3.6<5||braking(g)||g.stopping||g.brake)return
 if(g.keys.has('KeyW')||g.keys.has('ArrowUp'))return
 g.cruise=min(Math.round(g.v*3.6),maxCruise(g))
 g.preset=0
}

// Begin braking on pointer-down, even if a tap ends between frames.
export function pressBrake(g){
 g.preset=g.training?g.cruise||g.preset:0
 g.cruise=0
 // A finger still resting on Gas or Back must not restart the car.
 if(g.training)for(const code of ['KeyW','ArrowUp','KeyS','ArrowDown'])g.keys.delete(code)
 g.stopping=g.training&&g.v!==0
}

// Speed in m/s except for posted and selected speeds (km/h).
export function advance(g,dt,curvature=0){
 const key=(a,b)=>g.keys.has(a)||g.keys.has(b)
 const gas=key('KeyW','ArrowUp'),back=key('KeyS','ArrowDown'),stop=g.keys.has('Space')
 const speed=abs(g.v),prior=g.v
 const digital=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
 g.keySteer=approach(g.keySteer,digital,dt*(digital?1.85:5))
 const manual=g.wheel??(g.keySteer*(.32+.68*abs(g.keySteer)))
 if(!g.training||gas||back||prior===0)g.stopping=false
 g.brake=stop||g.stopping||(back&&prior>0)||(gas&&prior<0)
 if(back||stop||prior<0)g.cruise=0
 const limit=g.assist&&g.limit>0?g.limit/3.6:31
 if(g.cruise)g.cruise=min(g.cruise,maxCruise(g))

 if(g.brake){
  g.throttle=0
  g.v=Math.sign(prior)*max(0,speed-dt*(stop?8.2:g.stopping?4:5.5))
  if(g.v===0){g.v=0;g.stopping=false}
 }else if(back){
  g.throttle=0
  g.v=max(-3.3,prior-1.6*dt)
 }else if(gas||g.cruise){
  // Ease off in the last few km/h, never jump when the posted limit drops.
  const requested=g.cruise?g.cruise/3.6:limit
  const bend=clamp((abs(manual)-.22)/.68,0,1)
  const target=g.training&&bend>0?min(requested,Math.sqrt(4/(.2*bend))):requested
  const gap=target-prior
  const accel=min(g.cruise?2.45:max(1,3.55-speed*.115),max(.3,gap*1.6))
  g.throttle=approach(g.throttle, gap>0?accel:0,dt*11)
  g.v=gap>=0?min(target,prior+g.throttle*dt):max(target,prior-(target<requested?3.6:1.65)*dt)
 }else{
  g.throttle=0
  const drag=.26+.00135*speed*speed+(speed<2?.55:0)
  g.v=Math.sign(prior)*max(0,speed-drag*dt)
 }

 const v=(prior+g.v)/2
 const lock=min(maxAngle,Math.atan(5.5*wheelbase/max(1,v*v)))
 const input=manual||(g.training&&v>0&&!digital?Math.atan(wheelbase*curvature)/lock:0)
 // Return toward centre smoothly. A larger input is needed at higher speeds.
 const rate=input===0?10+min(6,speed*.5):13
 g.steer+=(input-g.steer)*(1-Math.exp(-rate*dt))
 if(abs(g.steer)<.0001&&!input)g.steer=0
 // Kinematic bicycle at the centre of the car. Limit lateral acceleration
 // at high speed while retaining full steering lock in tight city turns.
 const slope=Math.tan(lock*g.steer)
 const slip=Math.atan(.5*slope)
 const motion=v*dt
 const yaw=motion*cos(slip)*slope/wheelbase
 const heading=g.a+slip+yaw*.5
 return {motion,x:g.x+sin(heading)*motion,z:g.z-cos(heading)*motion,a:g.a+yaw}
}
