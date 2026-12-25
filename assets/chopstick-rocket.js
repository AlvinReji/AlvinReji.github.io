/* Super Heavy-inspired catch animation | original 2-bit artwork | one file */
(function () {
'use strict';
const W=74, B=24, BH=82, TH=150;
const PALETTE={
 light:['#1e293b','#64748b','#3b82f6','#f8fafc'],
 dark:['#2a3850','#8294ab','#60a5fa','#f1f5f9']
};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const rnd=Math.round;
function geometry(p,h,catchAge=Infinity){
 const towerY=h-TH-3, finalY=towerY+21, t=clamp((p-.78)/.22);
 const route=p<=.78?p:.78+.22*(t+t*t-t*t*t);
 const y=rnd(mix(6,Math.max(6,finalY),route));
 const x=rnd(mix(25,12,smooth((p-.58)/.28)));
 const reveal=smooth((p-.64)/.24),ty=rnd(mix(h+3,towerY,reveal));
 const close=smooth((p-.94)/.06);
 const impact=catchAge>=0&&catchAge<420?rnd(2*Math.sin(Math.PI*catchAge/220)*Math.exp(-catchAge/170)):0;
 return {x,y:y+impact,ty,armY:ty+35+impact,close,impact,finalY};
}
function render(ctx,p,h,time=0,mode='light',catchAge=Infinity,reduced=false){
 const pal=PALETTE[mode]||PALETTE.light;
 const r=(x,y,w,h,c)=>{if(w<=0||h<=0)return;ctx.fillStyle=pal[c];ctx.fillRect(rnd(x),rnd(y),rnd(w),rnd(h));};
 function line(x0,y0,x1,y1,c,width=1){
  x0=rnd(x0);y0=rnd(y0);x1=rnd(x1);y1=rnd(y1);
  let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
  for(;;){r(x0,y0,width,width,c);if(x0===x1&&y0===y1)break;const e=2*err;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}
 }
 ctx.clearRect(0,0,W,h);
 const {x,y,ty,armY,close,impact}=geometry(p,h,reduced?Infinity:catchAge);
 const tower=p>.64;
 const frame=reduced?0:Math.floor(time/100)%3;
 const power=1-smooth((p-.82)/.17);
 // Exhaust: a tight, directional blue-white plume rather than cartoon flames.
 let len=rnd((16+[0,4,2][frame])*power);
 let ex=x+11,ey=y+BH-3;
 if(len>=2){
  for(let j=0;j<len;j++){
   let span=Math.max(1,rnd(4*(1-j/len)));
   r(ex-span,ey+j,span*2+1,1,j<4?0:2);
   if(j<len*.68)r(ex-Math.max(0,span-2),ey+j,Math.max(1,(span-2)*2+1),1,j<6?3:2);
  }
  r(ex,ey+len,1,2,2);
 }
 // Tower structure enters from below as the landing area comes into view.
 if(tower){
  const tx=52;
  r(tx-3,ty+TH-5,22,5,0);r(tx-2,ty+TH-7,20,2,1);
  r(tx,ty+2,3,TH-8,0);r(tx+13,ty+2,3,TH-8,0);
  r(tx+1,ty+2,1,TH-8,1);r(tx+13,ty+3,1,TH-9,1);
  for(let i=7;i<TH-12;i+=12){
   r(tx,ty+i,16,2,1);
   line(tx+3,ty+i+2,tx+12,ty+i+10,1);
   line(tx+12,ty+i+2,tx+3,ty+i+10,0);
  }
  r(tx-1,ty,18,3,0);r(tx+2,ty-2,11,2,1);
  r(tx+6,ty+4,3,TH-13,0);r(tx+7,ty+4,1,TH-13,1);
  // Short vertical track and carriage at the catching height.
  r(tx-3,ty+22,3,30,1);r(tx-6,armY-6,8,13,0);
  r(tx-5,armY-4,7,2,2);r(tx-5,armY+5,7,2,1);
  // Rear arm, rendered behind the descending booster.
  const tipX=rnd(mix(38,x-1,close));const tipY=rnd(armY-mix(12,1,close));
  line(tx-5,armY-3,tipX+5,tipY,0,4);
  line(tx-4,armY-3,tipX+5,tipY,1,1);
  r(tipX,tipY-1,8,4,0);r(tipX,tipY-1,8,1,2);
 }
 // Booster: flat forward ring, steel cylinder, four grid-fin suggestion,
 // catch pins above the main barrel, and skirt/nozzles at the base.
 const s=(a,b,w,h,c)=>r(x+a,y+b,w,h,c);
 s(6,0,12,2,0);s(5,2,14,3,0);s(6,2,12,1,1);s(7,3,10,2,3);
 s(5,5,14,70,0);s(6,5,11,69,3);s(15,5,3,69,1);s(6,6,1,67,1);
 // longitudinal seams and stainless steel segments
 s(8,6,1,65,3);s(13,7,1,65,1);
 for(const k of [20,33,47,61,69]){s(6,k,11,1,1);s(7,k+1,5,1,3);}
 s(7,23,2,6,1);s(7,23,2,1,0);s(7,28,2,1,0);
 // grid fins: dark perforated rectangular panels instead of wings
 s(0,8,6,6,0);s(18,8,6,6,0);s(1,8,4,1,1);s(19,8,4,1,1);
 for(const a of [1,3,19,21]){s(a,10,1,1,3);s(a,12,1,1,1);}
 s(3,14,3,2,1);s(18,14,3,2,1);
 // visible catching hardpoints
 s(3,14,3,2,2);s(18,14,3,2,2);
 // lower skirt and engine cluster
 s(4,70,16,6,0);s(5,71,12,4,1);s(6,71,9,1,3);s(16,72,2,4,0);
 s(5,76,14,2,0);s(6,76,12,1,1);
 for(const a of [6,10,14]){s(a,78,3,3,0);s(a,80,3,1,1);}
 // Front arm closes around the catch pins. The booster remains suspended.
 if(tower){
  const tx=52, tipX=rnd(mix(38,x-1,close)),tipY=rnd(armY+mix(12,0,close));
  line(tx-5,armY+4,tipX+4,tipY,0,4);
  line(tx-4,armY+4,tipX+4,tipY,1,1);
  r(tipX,tipY,9,4,0);r(tipX,tipY,9,1,2);
  if(close>.88){r(x+3,armY,2,2,2);r(x+19,armY,2,2,2);}
 }
 // Landing plume disperses under the suspended engine skirt.
 if(p>.88 && (p<.999||catchAge<1100) && !reduced){
  const age=Number.isFinite(catchAge)?Math.max(0,catchAge):0;
  const q=clamp(age/1100),strength=(1-q)*smooth((p-.88)/.10);
  for(let i=0;i<21;i++){
   const seed=(i*17+11)%23, off=(seed-11)*(.6+q*1.4);
   const wy=ey+7+(i*7%17)+q*26;
   if(((i*13)%21)/21<strength)r(ex+off,wy,1+(i%4===0?1:0),1,i%4===0?2:1);
  }
 }
 // A brief mechanical latch glint and one-pixel settling motion.
 if(catchAge>=0&&catchAge<430&&!reduced){
  const a=catchAge/430, d=rnd(3+a*4);
  for(const sx of [x+4,x+20]){
   r(sx-d,y+15,2,1,2);r(sx+d,y+15,1,1,2);
   r(sx,y+15-d,1,1,3);
  }
 }
}
if(typeof module==='object'&&module.exports){module.exports={render,geometry,PALETTE,W,BH,TH};return;}
function mount(){
 if(document.getElementById('chopstick-rocket'))return;
 const style=document.createElement('style');
 style.textContent=`
 #chopstick-rocket{position:fixed;top:var(--chopstick-top,78px);bottom:var(--chopstick-bottom,10px);right:var(--chopstick-right,5px);width:var(--chopstick-width,74px);z-index:30;pointer-events:none;contain:layout paint;overflow:hidden;}
 #chopstick-rocket canvas{width:100%;height:100%;display:block;image-rendering:pixelated;}
 @media(max-width:1320px){#chopstick-rocket{width:var(--chopstick-width,60px)}}
 @media(max-width:900px){#chopstick-rocket{width:var(--chopstick-width,46px);right:var(--chopstick-right,2px)}}
 @media(max-width:480px){#chopstick-rocket{width:var(--chopstick-width,36px);right:var(--chopstick-right,1px)}}
 @media(max-height:280px){#chopstick-rocket{display:none}}
 `;
 document.head.appendChild(style);
 const rail=document.createElement('div');rail.id='chopstick-rocket';rail.setAttribute('aria-hidden','true');
 const canvas=document.createElement('canvas');rail.appendChild(canvas);document.body.appendChild(rail);
 const ctx=canvas.getContext('2d');if(!ctx){rail.remove();style.remove();return;}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=null,raf=0,prev=0,catchTime=null,height=0,lastKey='',destroyed=false;
 function getProgress(){
  const root=document.scrollingElement||document.documentElement, max=root.scrollHeight-root.clientHeight;
  return max<=1?0:max-root.scrollTop<=1?1:root.scrollTop<=1?0:clamp(root.scrollTop/max);
 }
 function tick(now){
  if(destroyed)return;
  const box=rail.getBoundingClientRect(),h=box.width>0?Math.round(box.height*W/box.width):0;
  if(h!==height){height=h;canvas.width=W;canvas.height=Math.max(h,1);ctx.imageSmoothingEnabled=false;lastKey='';}
  const goal=getProgress(),dt=Math.min(50,Math.max(1,now-prev||16));prev=now;
  if(current===null||reduced.matches)current=goal;else{current+=(goal-current)*(1-Math.exp(-dt/85));if(Math.abs(goal-current)<.0005)current=goal;}
  if(current>.985&&goal===1&&catchTime===null)catchTime=now;
  if(goal<.975)catchTime=null;
  const age=catchTime===null?Infinity:now-catchTime, html=document.documentElement;
  const theme=html.dataset.theme==='dark'||html.classList.contains('dark')?'dark':'light';
  const key=[theme,height,current,current<.999?Math.floor(now/100):0,age<1100?Math.floor(age/40):0].join('/');
  if(h>TH+40&&key!==lastKey){render(ctx,current,h,now,theme,age,reduced.matches);lastKey=key;}
  raf=requestAnimationFrame(tick);
 }
 raf=requestAnimationFrame(tick);
 window.chopstickRocket={destroy(){destroyed=true;cancelAnimationFrame(raf);rail.remove();style.remove();delete window.chopstickRocket;}};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
