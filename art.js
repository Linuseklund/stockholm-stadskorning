import * as T from 'three'
import {rng,PI,sin,cos,floor,min,max} from './city.js'
export function canvas(w,h=w){
 let c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
export function texture(g,wrap=false){
 let t=new T.CanvasTexture(g.canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function gradient(g,y,h,...stops){
 let a=g.createLinearGradient(0,y,0,y+h)
 stops.forEach((s,i)=>a.addColorStop(i/(stops.length-1),s));return a
}
function kit(g){
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disk(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()}
 function poly(c,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=c;g.fill()}
 function text(s,x,y,size,c='#fff'){g.font='bold '+size+'px Arial';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y)}
 return {rect,disk,poly,text}
}
export function grain(g,strength,rand){
 const a=g.getImageData(0,0,g.canvas.width,g.canvas.height)
 for(let i=0;i<a.data.length;i+=4){
  const n=(rand()-.5)*strength
  for(let j=0;j<3;j++)a.data[i+j]+=n
 }
 g.putImageData(a,0,0)
}
export function facade(i){
 const g=canvas(512,1024),r=rng(i+.2),{rect,text,poly}=kit(g)
 const wall=['#ffd693','#f7e4c4','#f4ac81','#fae8cd','#e2c29f','#ffdf9a','#fdc2a6','#efdcbc','#e7e5d4','#ffcb84','#da9471','#fad8ad'][i]
 const trim=['#f8ecd5','#fff5dc','#eddabc'][i%3],frame=i%3==0?'#523d33':'#e7e2d5',base=i%2?'#c3b39f':'#dfcead'
 const store=['BAGERI','APOTEK','BLOMMOR','CAFÉ','BUTIK','KONDITORI','SALONG','BÖCKER','ATELJÉ','KÖK & BAR','KAFFE','LIVS'][i]
 rect(0,0,512,1024,wall)
 for(let y=0;y<1024;y+=26){
  if(i%3==2||y>575){
   rect(0,y,512,1,'#674e3850');rect(0,y+1,512,1,'#fff6')
   for(let x=(y%52)*2;x<512;x+=128)rect(x,y,1,26,'#66442630')
  }
 }
 for(let x of [0,492]){
  for(let y=0;y<849;y+=26){rect(x,y,20,24,trim);rect(x,y+24,20,2,'#674b3266')}
 }
 for(let row=0;row<5;row++){
  let y=58+row*157
  for(let c=0;c<4;c++){
   let x=c*128+33,h=98
   rect(x-9,y-9,86,h+21,'#53443857')
   rect(x-10,y-10,82,h+18,trim)
   rect(x-3,y-3,68,h+6,'#735e51')
   rect(x,y,62,h,gradient(g,y,h,'#192535',r()>.5?'#516775':'#374c62',row==0?'#91b5cf':'#788389','#273345'))
   rect(x,y,62,h,'rgba(24,18,17,'+r()*.5+')')
   if(r()<.7){
    poly('#ecddc965',x,y,x+16,y,x+7,y+76,x+12,y+98,x,y+98)
    poly('#e2d6c470',x+62,y,x+43,y,x+53,y+72,x+50,y+98,x+62,y+98)
   }
   if(r()<.22)rect(x,y,62,18+r()*46,'#dbd3bc94')
   for(let dx of [0,29,59])rect(x+dx,y,3,h,frame)
   for(let dy of [0,30,h-3])rect(x,y+dy,62,3,frame)
   rect(x,y,62,14,gradient(g,y,14,'#110e0bb0','#120e0900'))
   rect(x-12,y+h+5,91,16,gradient(g,y+h+5,16,'#2c2018a8','#593c1e00'))
   rect(x-13,y+h,88,7,trim);rect(x-13,y+h,88,2,'#fff7ec')
   if(row==2||row==3){
    rect(x-13,y-17,94,12,'#74553583');rect(x-16,y-20,94,8,trim)
    if(i%3==1)poly(trim,x-13,y-20,x+31,y-37,x+75,y-20)
   }
   if((row==3||row==1)&&i%2&&c==1){
    rect(x-14,y+h,103,27,'#3b2d2447');rect(x-17,y+h-3,98,8,'#766958')
    for(let j=0;j<=96;j+=6)rect(x-17+j,y+h-39,2,38,'#23292b')
    rect(x-18,y+h-40,99,4,'#282e33');rect(x-18,y+h-32,99,2,'#282e33')
   }
  }
 }
 rect(0,821,512,203,base)
 for(let y=821;y<1024;y+=25){rect(0,y,512,2,'#847365');rect(0,y+2,512,1,trim)}
 for(let y of [0,193,660,806]){
  rect(0,y+12,512,y==0?40:19,gradient(g,y+12,y==0?40:19,'#52372399','#583f2b00'))
  rect(0,y,512,13,trim);rect(0,y+6,512,2,'#ac9583');rect(0,y,512,2,'#fff9ec')
 }
 rect(0,983,512,41,'#96897c')
 for(let x of [30,164,414]){
  let w=x==164?214:70
  rect(x-6,863,w+12,136,'#e7dcc9');rect(x,868,w,124,gradient(g,868,124,'#122028','#45545c','#1d252a'))
  for(let j=0;j<w;j+=37)rect(x+j,870,4,125,'#2b2a25')
  rect(x,913,w,4,'#262220')
  for(let j=0;j<4;j++)rect(x+r()*(w-20),934+r()*35,10,5,'#ffdea561')
 }
 let tint=['#233f3a','#7f3830','#353334','#244750'][i%4]
 rect(149,832,243,37,tint);text(store,270,859,22,'#ffefd2')
 if(i%2==0){
  rect(143,874,258,54,'#2c1f168b');rect(139,870,258,28,tint)
  for(let x=139;x<397;x+=24)rect(x,870,11,26,'#f8eee0')
 }
 rect(0,820,512,204,gradient(g,820,204,'#14152100','#14152114','#1415216e'))
 grain(g,13,r)
 return texture(g,true)
}
export function tree(i){
 let g=canvas(512),rand=rng(123+i),{disk}=kit(g)
 function branch(x,y,len,angle,w,level){
  if(level<=3&&y>326)angle*=.48
  let X=x+sin(angle)*len,Y=y-cos(angle)*len
  if(level<=3&&Y>348)return
  g.strokeStyle=level>3?'#44392e':'#534738';g.lineWidth=w;g.lineCap='round'
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  if(level>0)for(let k=-1;k<=1;k++)branch(X,Y,len*(.56+.21*rand()),angle*.77+k*(.46+.66*rand())+(rand()-.5)*.4,w*.63,level-1)
  else{
   let light=rand()*11+(300-Y)*.084+(X-256)*.028
   for(let k=0;k<110;k++){
    let a=rand()*PI*2,d=rand()**.6*38,off=cos(a)*d
    let x=X+sin(a)*d,y=Y+off*.84
    if(y>365||x<4||x>508)continue;let l=max(13,light+17-off*.41+rand()*12-(k<45?8:0))
    disk(x,y,1+rand()*4,'hsl('+(82+i*6+rand()*9)+' '+(34+rand()*19)+'% '+l+'%)')
   }
  }
 }
 branch(256,510,144,0,15,5)
 return texture(g)
}
export function signArt(code){
 let g=canvas(256),{disk,rect,poly,text}=kit(g)
 const red='#d81723',yellow='#ffda18',blue='#005bb4'
 if(!isNaN(code)||code=='entry'||code=='circle'){
  disk(128,128,127,'#34393c');disk(128,128,125,code=='circle'?'white':red)
  if(code=='entry')rect(30,104,196,48,yellow)
  else if(code=='circle'){
   disk(128,128,117,blue)
   for(let i=0;i<3;i++){poly('white',61,105,95,47,154,47,154,28,198,62,154,96,154,77,111,77,86,120);g.translate(128,128);g.rotate(-2*PI/3);g.translate(-128,-128)}
  }else{disk(128,128,96,yellow);text(code,128,169,116,'#151616')}
 }else if(code=='give_way'){
  poly(red,1,15,255,15,128,240);poly(yellow,44,41,212,41,128,191)
 }else if(code=='stop'){
  for(let s of [127,118]){g.beginPath();for(let i=0;i<8;i++){let a=PI/4*(i+.5);g.lineTo(128+sin(a)*s,128+cos(a)*s)}g.fillStyle=s==127?'white':red;g.fill()}
  text('STOP',128,154,71)
 }else{
  rect(0,0,256,256,'#fff');rect(5,5,246,246,blue)
  if(code=='bus'){text('BUSS',128,151,64)}
  else{
   poly('white',20,218,128,26,236,218)
   let b='#0d1016'
   disk(131,91,11,b);poly(b,120,103,138,103,146,153,162,183,151,189,129,157,110,190,98,183,119,145)
   poly(b,128,103,103,117,91,144,100,148,113,124,127,117,150,144,167,137,165,128,153,132,138,103)
   for(let x=44;x<205;x+=33)poly(b,x,198,x+18,198,x+22,211,x-5,211)
  }
 }
 return texture(g)
}
export function sky(){
 let g=canvas(2048,768),r=rng(47),{rect}=kit(g)
 rect(0,0,2048,768,gradient(g,0,744,'#2776be','#428ed7','#77b6ed','#cae4f6','#fff5df'))
 const noise=Array.from({length:256*256},()=>r())
 function smooth(t){return t*t*(3-2*t)}
 function n(x,y){
  let j=floor(x),k=floor(y),a=smooth(x-j),b=smooth(y-k)
  function v(u,v){return noise[(u&255)+256*(v&255)]}
  return (v(j,k)*(1-a)+v(j+1,k)*a)*(1-b)+(v(j,k+1)*(1-a)+v(j+1,k+1)*a)*b
 }
 let pixels=g.getImageData(0,0,2048,768)
 for(let y=160;y<683;y++)for(let x=0;x<2048;x++){
  let q=(683-y)/365,d=1/(q+.04),angle=x*PI/1024,u=80+cos(angle)*d*4,v=70+sin(angle)*d*4
  let value=n(u,v)*.56+n(u*2,v*2)*.24+n(4*u,4*v)*.12+n(8*u,8*v)*.06+n(17*u,17*v)*.03
  let a=min(1,max(0,(value-.49)*5))*min(1,q*3)*min(1,(y-160)/100)
  for(let c=0;c<3;c++){let k=(y*2048+x)*4+c;pixels.data[k]=pixels.data[k]*(1-a)+a*(249+c*3-36*(1-n(u*2,v*2)))}
 }
 g.putImageData(pixels,0,0)
 return texture(g)
}
