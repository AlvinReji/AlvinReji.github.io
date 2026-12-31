/* Engineering notebook entrance — isolated progressive enhancement. */
(() => {
'use strict';
const html=document.documentElement;
const releasePending=()=>html.classList.remove('engineering-notebook-pending');
const query=new URLSearchParams(location.search);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const forced=matchMedia('(forced-colors: active)');
const nav=performance.getEntriesByType?.('navigation')?.[0];
if(window.__engineeringNotebookTimedOut||window.parent!==window||query.get('analytics_preview')==='1'||reduced.matches||forced.matches||
   (location.hash&&location.hash!=='#home')||nav?.type==='back_forward'||window.scrollY>8){releasePending();return;}
const seenKey='alvin-engineering-notebook-v1';
try{if(sessionStorage.getItem(seenKey)){releasePending();return;}}catch(_){}
if(!document.body||document.getElementById('engineering-notebook-intro')){releasePending();return;}
const mobileIntro=matchMedia('(max-width: 768px) and (orientation: portrait)').matches;
const root=document.createElement('div');
root.id='engineering-notebook-intro';
root.setAttribute('tabindex','-1');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Engineering notebook introduction');
root.setAttribute('data-analytics-private','');
root.innerHTML=`<div class="nb-screen" aria-hidden="true"><div class="nb-scene"><div class="nb-world">
      <div class="nb-desk"><div class="nb-pencil"><i></i></div><div class="nb-light"></div></div>
      <div class="nb-book">
        <div class="nb-page-stack"></div>
        <div class="nb-right nb-paper">
          <div class="nb-page-label"><span>MECHANICAL DESIGN</span></div>
          <canvas class="nb-drawing nb-airfoil" width="560" height="760" aria-hidden="true"></canvas>
        </div>
        <div class="nb-cover">
          <div class="nb-front">
            <div class="nb-cover-rule"></div><div class="nb-cover-name">Alvin Reji</div><div class="nb-cover-sub">ENGINEERING<br>NOTEBOOK</div>
            <div class="nb-cover-mark">AR</div>
            <div class="nb-cover-band"></div>
          </div>
          <div class="nb-back nb-paper">
            <div class="nb-page-label"><span>SYSTEMS ENGINEERING</span></div>
            <canvas class="nb-drawing nb-systems" width="560" height="760" role="img" aria-label="Systems V-model, engineering requirements and verification traceability matrix"></canvas>
          </div>
        </div>
        <div class="nb-turn">
          <div class="nb-turn-front nb-paper">
            <div class="nb-page-label"><span>DESIGN &amp; VERIFICATION</span></div>
            <canvas class="nb-drawing nb-review" width="560" height="760" role="img" aria-label="Trade study, force analysis, testing and procurement checklist"></canvas>
          </div>
          <div class="nb-turn-back nb-paper">
            <div class="nb-page-label"><span>AEROSPACE SYSTEMS</span></div>
            <canvas class="nb-drawing nb-satellite" width="560" height="760" aria-hidden="true"></canvas><canvas class="nb-drawing nb-rocket-ink" width="560" height="760" aria-hidden="true"></canvas>
          </div>
        </div>
        <canvas class="nb-page-curl" width="850" height="725" aria-hidden="true"></canvas>
      </div>
    </div></div>
<canvas class="nb-flight-trail" aria-hidden="true"></canvas>
<canvas class="nb-rocket-actor" width="164" height="600" aria-hidden="true"></canvas>
</div>
<audio class="nb-cinematic-audio" preload="auto" src="assets/${mobileIntro?'engineering-notebook-intro-mobile.mp3':'engineering-notebook-intro-hold.mp3'}?v=8"></audio>
<div class="nb-controls"><button type="button" class="nb-sound" aria-pressed="true" aria-label="Mute introduction sound" title="Mute sound"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><g class="nb-sound-waves"><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></g><path class="nb-muted-mark" d="m16 9 5 6m0-6-5 6"/></svg></button><button type="button" class="nb-skip" aria-label="Skip introduction" title="Skip intro"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M6 4.5v15l12-7.5z" fill="currentColor"/><path d="M20 5v14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>`;
const $=s=>root.querySelector(s);
const screen=$('.nb-screen'),scene=$('.nb-scene'),world=$('.nb-world'),book=$('.nb-book'),cover=$('.nb-cover'),
 turn=$('.nb-turn'),systems=$('.nb-systems'),review=$('.nb-review'),left=$('.nb-satellite'),right=$('.nb-airfoil'),
 curlCanvas=$('.nb-page-curl'),actor=$('.nb-rocket-actor'),trail=$('.nb-flight-trail'),cinematicAudio=$('.nb-cinematic-audio'),
 soundToggle=$('.nb-sound'),skipToggle=$('.nb-skip'),rocketInk=$('.nb-rocket-ink');
// Hold a fully painted closed notebook before the existing page-turn timeline.
const dur=mobileIntro?5100:7600,coverHold=mobileIntro?1300:500,totalDur=dur+coverHold,audioRate=1;
// Portrait has its own sound mix at the exact visual cue times; desktop retains its soundtrack.
const audioLead=2,audioOffset=mobileIntro?0:audioLead-coverHold/1000,audioEnd=mobileIntro?totalDur/1000:audioLead+7.6;
let lastAudioCheck=-Infinity;
function expectedAudioTime(now=performance.now()){
 return Math.min(audioEnd,audioOffset+(started!==null?Math.max(0,(now-started)/1000):0));
}
function checkMobileAudioSync(now){
 if(!mobileIntro||!soundEnabled||autoplayBlocked||cinematicAudio.paused||cinematicAudio.seeking||cinematicAudio.readyState<2||now-lastAudioCheck<500)return;
 lastAudioCheck=now;
 const target=expectedAudioTime(now);
 // Correct only meaningful drift, without interrupting playback with continual seeking.
 if(Math.abs(cinematicAudio.currentTime-target)>.14){
  try{cinematicAudio.currentTime=target;}catch(_){}
 }
}
let current=0,sourceFade=0,raf=0,watchdog=0,started=null,firstPaint=false,ended=false,soundEnabled=true,soundAttempt=0,autoplayBlocked=false,backgroundResumed=false,sceneGone=false,sheetsSettled=false;
const priorFocus=document.activeElement,changedInert=[];let bodyObserver=null;
let viewport={w:0,h:0,sc:1},landing=null;
function resumeBackground(){if(backgroundResumed)return;backgroundResumed=true;html.classList.add('engineering-notebook-revealing');window.dispatchEvent(new Event('engineering-notebook-resume'));}
function measure(){const box=screen.getBoundingClientRect(),w=box.width,h=box.height;viewport={w,h,sc:Math.min(w/675,h/540)};landing=null;sizeMobile(w,h);}

function finish(){
 if(ended)return;ended=true;cancelAnimationFrame(raf);clearTimeout(watchdog);
 cinematicAudio.pause();mobileSheets.clear();bodyObserver?.disconnect();scene.style.display='none';root.remove();releasePending();html.classList.remove('engineering-notebook-playing');resumeBackground();html.classList.remove('engineering-notebook-revealing');
 for(const el of changedInert)el.inert=false;
 document.removeEventListener('keydown',keyHandler,true);
 window.removeEventListener('pagehide',finish);window.removeEventListener('resize',measure);
 reduced.removeEventListener?.('change',preferenceChanged);forced.removeEventListener?.('change',preferenceChanged);
 if(priorFocus instanceof HTMLElement&&priorFocus!==document.body&&priorFocus.isConnected)priorFocus.focus({preventScroll:true});
}
function preferenceChanged(){if(reduced.matches||forced.matches)finish();}
function keyHandler(e){
 if(e.key==='Escape'){e.preventDefault();finish();return;}
 if(e.key==='Tab'){e.preventDefault();const next=document.activeElement===soundToggle?skipToggle:document.activeElement===skipToggle?soundToggle:e.shiftKey?skipToggle:soundToggle;next.focus({preventScroll:true});return;}
 if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!(e.key===' '&&root.contains(e.target)&&e.target instanceof HTMLButtonElement))e.preventDefault();
}
function updateSound(on,blocked=false){
 soundEnabled=on;autoplayBlocked=blocked;cinematicAudio.muted=!on;
 soundToggle.setAttribute('aria-pressed',String(on));soundToggle.setAttribute('data-blocked',String(blocked));
 const label=blocked?'Start sound (browser requires a click)':on?'Mute introduction sound':'Enable introduction sound';
 soundToggle.setAttribute('aria-label',label);soundToggle.title=blocked?'Click to play sound':on?'Mute sound':'Enable sound';
}
function enableSound(){
 if(ended)return;const attempt=++soundAttempt;updateSound(true,false);
 const elapsed=expectedAudioTime();
 try{cinematicAudio.playbackRate=audioRate;}catch(_){}
 try{cinematicAudio.currentTime=Math.min(audioEnd,elapsed);}catch(_){}
 let promise;try{promise=cinematicAudio.play()}catch(_){updateSound(true,true);return;}
 Promise.resolve(promise).then(()=>{
   if(ended||attempt!==soundAttempt){if(ended||!soundEnabled)cinematicAudio.pause();return;}
   const now=expectedAudioTime();
   try{if(Math.abs(cinematicAudio.currentTime-now)>(mobileIntro?.075:.18))cinematicAudio.currentTime=Math.min(audioEnd,now)}catch(_){}
   updateSound(true,false);
 }).catch(()=>{if(!ended&&attempt===soundAttempt)updateSound(true,true);});
}
soundToggle.addEventListener('click',()=>{
 if(autoplayBlocked||!soundEnabled)enableSound();
 else{soundAttempt++;cinematicAudio.pause();updateSound(false);}
});
// A genuine click anywhere in the intro unlocks sound if the browser blocked autoplay.
// Never pause the visuals waiting for sound permission.
skipToggle.addEventListener('click',finish);
root.addEventListener('click',e=>{if(!ended&&autoplayBlocked&&soundEnabled&&!soundToggle.contains(e.target)&&!skipToggle.contains(e.target))enableSound();});
root.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
root.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const leftOps=[],rightOps=[],satOps=[];
function L(o,x,y,X,Y,w=.7,dash=false){o.push({type:'l',x,y,X,Y,w,dash})}
function P(o,p,w=.85){for(let i=1;i<p.length;i++)L(o,...p[i-1],...p[i],w)}
function E(o,x,y,rx,ry=rx,w=.65){o.push({type:'e',x,y,rx,ry,w})}
function T(o,s,x,y,n=7.1,bold=false){o.push({type:'t',s,x,y,n,bold})}
function R(o,x,y,w,h,l=.55){P(o,[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],l)}
function arrow(o,x,y,x2,y2,w=.6){L(o,x,y,x2,y2,w);let a=Math.atan2(y2-y,x2-x);L(o,x2,y2,x2-4*Math.cos(a-.4),y2-4*Math.sin(a-.4),w);L(o,x2,y2,x2-4*Math.cos(a+.4),y2-4*Math.sin(a+.4),w)}
function dimH(o,x,X,y,from,label){L(o,x,from,x,y+3,.45);L(o,X,from,X,y+3,.45);L(o,x,y,X,y,.5);arrow(o,x+9,y,x,y,.5);arrow(o,X-9,y,X,y,.5);o.push({type:'t',s:label,x:(x+X)/2,y:y-3,n:6.5,align:'center',knockout:true})}
function dimV(o,y,Y,x,from,label){L(o,from,y,x-3,y,.45);L(o,from,Y,x-3,Y,.45);L(o,x,y,x,Y,.5);arrow(o,x,y+7,x,y,.5);arrow(o,x,Y-7,x,Y,.5);o.push({type:'t',s:label,x:x+3,y:(y+Y)/2+2,n:6.5,knockout:true})}
function call(o,x,y,X,Y,end,s){E(o,x,y,1.4,1.4,.65);P(o,[[x,y],[X,Y],[end,Y]],.55);T(o,s,Math.min(X,end),Y-3,6.3)}
function label(o,s,x,y){T(o,s,x,y,8,true)}
// SHEET 01 — launch vehicle, side elevation and propulsion system section.
const a=leftOps;
label(a,'LAUNCH VEHICLE',13,45);T(a,'SIDE ELEVATION · SCHEMATIC',13,55,6.2);
const cx=60,yt=69,yb=321;L(a,cx,63,cx,330,.38,true);
const rocketBegin=a.length;
P(a,[[cx,yt],[54,79],[47,98],[46,115],[46,293],[40,313],[46,313],[46,321],[74,321],[74,313],[80,313],[74,293],[74,115],[73,98],[66,79],[cx,yt]],1.25);
P(a,[[50,114],[50,293],[70,293],[70,114]],.55);
[115,120,163,168,207,212,257,263,292,297,308].forEach(y=>L(a,46,y,74,y,.6));
for(let y of [126,171,216,267]){P(a,[[51,y],[69,y],[69,y+30],[51,y+30],[51,y]],.4);E(a,60,y+15,7.4,10,.35)}
P(a,[[46,286],[35,306],[35,315],[46,315]],.8);P(a,[[74,286],[85,306],[85,315],[74,315]],.8);
for(let k=0;k<5;k++){L(a,47+k*5,313,48+k*5,320,.45)}
// Section ribs, cutaway hatching and light mechanical detail.
for(let j=0;j<8;j++){const y=123+j*4.7;L(a,47,y,50,y+3,.35);L(a,70,y+3,73,y,.35);}
for(let j=0;j<6;j++){const y=173+j*5;L(a,47,y,50,y+3,.35);L(a,70,y+3,73,y,.35);}
for(let j=0;j<7;j++){const y=218+j*5;L(a,47,y,50,y+3,.35);L(a,70,y+3,73,y,.35);}
P(a,[[54,99],[60,86],[66,99],[66,112],[54,112],[54,99]],.48);
P(a,[[51,122],[56,128],[64,128],[69,122]],.5);P(a,[[51,153],[56,157],[64,157],[69,153]],.5);
P(a,[[51,171],[56,177],[64,177],[69,171]],.5);P(a,[[51,200],[56,204],[64,204],[69,200]],.5);
P(a,[[51,216],[56,222],[64,222],[69,216]],.5);P(a,[[51,246],[56,250],[64,250],[69,246]],.5);
for(let j=0;j<4;j++){E(a,52+j*5,261,1.1,1.1,.45);}
// Longitudinal cutaway shell, ribbing, detail fasteners and stiffeners.
for(let j=0;j<26;j++){const y=120+j*6.3;L(a,46.8,y,49.6,y+1.6,.30);L(a,70.4,y+1.6,73.2,y,.30)}
for(let i=0;i<7;i++){const y=128+i*4.1;L(a,53,y,67,y,.27)}
for(let i=0;i<7;i++){const y=177+i*4.1;L(a,53,y,67,y,.27)}
for(let i=0;i<6;i++){const y=223+i*4.1;L(a,53,y,67,y,.27)}
P(a,[[53,270],[57,266],[63,266],[67,270],[67,288],[53,288],[53,270]],.45);
for(let x of [54.5,58,61.5,65]){L(a,x,270,x,286,.35);E(a,x,289,1.1,.9,.35)}
P(a,[[47,296],[53,303],[67,303],[73,296]],.5);L(a,54,304,66,304,.5);
const rocketDrawing=a.slice(rocketBegin);rocketDrawing.forEach(o=>o.rocket=true);
dimV(a,69,321,21,46,'L');dimH(a,46,74,340,321,'Ø D');
call(a,70,93,87,82,124,'FAIRING');
call(a,74,168,84,178,126,'INTERSTAGE');
call(a,70,232,89,222,124,'STRUCTURE');
call(a,74,304,87,288,124,'AFT SECTION');
T(a,'NTS',13,354,6);T(a,'L, D: configuration dependent',13,362,6);
L(a,132,45,132,359,.5);
// Original architecture sketch of a direct-drive, two-spool high-bypass turbofan.
label(a,'TURBOFAN / SECTION',143,45);T(a,'TWO-SPOOL · AXIAL SECTION · NTS',143,55,5.8);
const ey=124, mirror=y=>2*ey-y;
const sym=(points,w=.65)=>{P(a,points,w);P(a,points.map(([x,y])=>[x,mirror(y)]),w)};
L(a,140,ey,270,ey,.36,true);
// Inlet lip, fan casing and separate bypass exhaust duct.
sym([[144,90],[145,86],[150,82],[157,81],[169,82],[183,84],[199,86],[215,88],[230,90]],1.05);
sym([[144,90],[148,88],[155,88],[168,89],[182,90],[198,92],[215,94],[230,96]],.72);
for(let x=150;x<=226;x+=4){let y=x<169?81+Math.abs(x-157)/12:82+(x-169)*8/61;L(a,x,y+1,x+2.5,y+4,.29);L(a,x,mirror(y+1),x+2.5,mirror(y+4),.29)}
// Spinner, fan disk and bypass splitter: common front-view fan diameter.
P(a,[[146,124],[150,120],[155,116],[161,115],[165,118],[165,130],[161,133],[155,132],[150,128],[146,124]],.9);
sym([[165,115],[170,111],[175,107],[183,108],[195,109],[207,108],[217,105],[227,106],[239,108],[253,110],[263,114],[270,116]],.85);
sym([[175,107],[178,103],[185,104],[198,105],[207,104],[216,100],[226,101],[237,104],[253,107],[267,111]],.5);
// Swept fan blades, outlet guide vane and blade attachment.
sym([[157,115],[155,108],[153,99],[151,90],[156,89],[160,98],[162,108],[162,115],[157,115]],.85);
sym([[169,113],[167,107],[165,97],[165,90],[168,90],[171,103],[173,110],[169,113]],.48);
sym([[157,116],[157,119],[163,119],[163,116]],.5);
// Axial compressor: alternating stator/rotor rows and shrinking annulus.
const rotor=(x,top,root)=>sym([[x-1.2,root],[x-1.8,top+1],[x+.4,top],[x+1.4,root],[x-1.2,root]],.55);
const stator=(x,top,root)=>sym([[x-.9,top],[x+.85,top],[x-.1,root],[x-1.35,root],[x-.9,top]],.43);
sym([[175,116],[182,115],[191,114],[200,113],[207,113]],.62);
for(let [i,x] of [178,183,188,193,198,203].entries()){
 const tip=108+i*.65,root=117-i*.55;rotor(x,tip,root);stator(x+2.4,tip+.35,root);
}
// Annular combustor liner, dome and fuel injector; core opens toward HPT.
sym([[207,113],[209,110],[212,108],[218,108],[224,110],[226,113]],.69);
sym([[207,116],[211,116],[216,114],[222,114],[226,116]],.55);
sym([[210,110],[210,113],[213,114]],.6);
sym([[211,108],[213,105],[217,105]],.52);
for(let x=213;x<=222;x+=3){E(a,x,109.6,.48,.48,.35);E(a,x,mirror(109.6),.48,.48,.35)}
// High-pressure turbine followed by the expanding low-pressure turbine.
sym([[226,116],[231,116],[236,115],[242,114],[249,112],[257,113],[270,119]],.65);
for(let [i,x] of [228,233,239,245,251].entries()){
 const top=[110,109.7,108.5,108.5,109.5][i],root=[116.5,116.3,115.2,114.2,113.5][i];
 stator(x-1.8,top,root);rotor(x,top,root);
}
// Concentric shafts: LP shaft inside HP shaft; fan and LPT share LP shaft.
R(a,161,122.5,91,3,.54);R(a,183,118.6,51,2.3,.45);R(a,183,127.1,51,2.3,.45);
for(let x of [164,181,232,248]){R(a,x,120.3,2.5,7.4,.48);E(a,x+1.25,121.4,.65,.65,.32);E(a,x+1.25,126.6,.65,.65,.32)}
// Fan and core flow directions in their respective passages.
arrow(a,146,96,151,96,.43);arrow(a,181,97,194,97,.47);arrow(a,210,97,225,98,.47);arrow(a,258,117,267,119,.44);
T(a,'INLET',143,69,5.6);P(a,[[149,71],[149,77],[146,86]],.45);
T(a,'FAN',163,69,5.6);P(a,[[166,71],[166,76],[157,96]],.45);
T(a,'BYPASS DUCT',202,69,5.6);P(a,[[218,71],[218,80],[211,97]],.45);
T(a,'LPC',143,172,5.7);P(a,[[153,169],[174,162],[180,138]],.46);
T(a,'HPC',166,181,5.7);P(a,[[175,177],[193,162],[195,138]],.46);
T(a,'COMBUSTOR',192,172,5.5);P(a,[[210,169],[215,152],[217,139]],.46);
T(a,'HPT',227,181,5.7);P(a,[[234,176],[232,151],[231,138]],.46);
T(a,'LPT',251,172,5.7);P(a,[[257,168],[249,149],[247,138]],.46);
L(a,143,185,267,185,.4);
// Front elevation derived from the very same fan case, tip and hub radii.
label(a,'FRONT ELEVATION / INLET',143,197);
const fx=205,fy=250,caseR=43,tipR=35,hubR=9;
E(a,fx,fy,caseR,caseR,1.05);E(a,fx,fy,39,39,.6);E(a,fx,fy,tipR,tipR,.45);E(a,fx,fy,hubR,hubR,.8);E(a,fx,fy,5.6,5.6,.42);
const polar=(r,t)=>[fx+r*Math.cos(t),fy+r*Math.sin(t)];
// 18 tapered, swept blades with visible root, leading and trailing edges.
for(let i=0;i<18;i++){const t=i*Math.PI/9;
 const lead=[],trail=[];for(let j=0;j<=8;j++){const u=j/8,r=hubR+u*(tipR-hubR),sweep=.62*u*u;lead.push(polar(r,t+sweep));trail.push(polar(r,t+sweep+.21-.06*u));}
 P(a,[...lead,...trail.reverse(),lead[0]],.62);
 P(a,[polar(11,t+.09),polar(20,t+.12+.62*(11/26)**2),polar(31,t+.12+.62*(22/26)**2)],.25);
}
L(a,fx-caseR-5,fy,fx+caseR+5,fy,.35,true);L(a,fx,fy-caseR-5,fx,fy+caseR+5,.35,true);
dimH(a,fx-caseR,fx+caseR,306,fy,'Ø F');
T(a,'FAN CASE OD',145,319,6.2);T(a,'18 FAN BLADES',217,319,5.8);
R(a,140,327,129,35);L(a,140,343,269,343,.45);L(a,218,343,218,362,.45);T(a,'PROPULSION ARCHITECTURE',146,337,6.5,true);T(a,'LP / HP SPOOLS',146,352,6);T(a,'NTS',225,352,6);
// Construction views, fastener details and concise design notes in remaining margins.
T(a,'FLANGE DETAIL',84,240,6.2,true);E(a,106,254,12,12,.65);E(a,106,254,8.5,8.5,.5);
for(let i=0;i<6;i++){let th=i*Math.PI/3;E(a,106+9.8*Math.cos(th),254+9.8*Math.sin(th),1.2,1.2,.4)}
L(a,91,254,121,254,.35,true);L(a,106,239,106,269,.35,true);
T(a,'BOLT CIRCLE',86,273,5.5);
label(a,'SEC. A–A',86,111);E(a,106,126,12,12,.75);E(a,106,126,9.6,9.6,.55);
for(let i=0;i<8;i++){let th=i*Math.PI/4;L(a,106+9.6*Math.cos(th),126+9.6*Math.sin(th),106+12*Math.cos(th),126+12*Math.sin(th),.4)}
L(a,92,126,120,126,.35,true);L(a,106,112,106,140,.35,true);
T(a,'SHELL CUT',88,145,5.8);L(a,38,126,45,126,.55,true); L(a,74,126,81,126,.55,true);T(a,'A',35,121,6);T(a,'A',77,121,6);
// SHEET 02 — satellite isometric, CubeSat bus, antenna and solar-cell callouts.
const b=rightOps;
label(b,'1U CUBESAT / ISOMETRIC',13,45);T(b,'MECHANICAL CONFIGURATION',13,55,6.4);
const q=satOps,top=[139,78],r=[174,97],f=[139,118],l=[104,97],rb=[174,166],fb=[139,187],lb=[104,166];
P(q,[top,r,f,l,top],1.2);P(q,[l,lb,fb,rb,r],1.2);L(q,...f,...fb,1.2);
P(q,[[109,103],[134,120],[134,178],[109,162],[109,103]],.65);P(q,[[144,120],[169,104],[169,162],[144,178],[144,120]],.65);
for(let i=0;i<6;i++){L(q,112,126+i*5,131,138+i*5,.45);L(q,147,138+i*5,166,126+i*5,.45)}
P(q,[[113,97],[139,84],[165,97],[139,112],[113,97]],.55);E(q,139,97,8,4,.6);
L(q,139,78,139,63,1);L(q,139,63,149,54,.85);L(q,139,63,129,54,.85);
function panel(side){const A=side<0?[104,126]:[174,126],B=[A[0]+side*13,A[1]-8],C=[B[0]+side*63,B[1]-28],D=[C[0]+side*3,C[1]+34],F=[B[0]+side*3,B[1]+34];L(q,...A,...B,1.5);P(q,[B,C,D,F,B],1.05);
for(let i=1;i<5;i++){let t=i/5;L(q,mix(B[0],C[0],t),mix(B[1],C[1],t),mix(F[0],D[0],t),mix(F[1],D[1],t),.5)}
for(let i=1;i<3;i++){let t=i/3;L(q,mix(B[0],F[0],t),mix(B[1],F[1],t),mix(C[0],D[0],t),mix(C[1],D[1],t),.5)}}
panel(-1);panel(1);
for(let i=0;i<4;i++){E(q,109,108+i*15,1.6,1.6,.55);E(q,169,110+i*14,1.6,1.6,.55);}
P(q,[[115,157],[121,153],[127,157],[127,169],[121,173],[115,169],[115,157]],.7);E(q,121,163,3.4,5,.55);
P(q,[[148,151],[160,144],[165,147],[165,157],[153,164],[148,161],[148,151]],.55);
for(let j=0;j<3;j++)L(q,152+j*4,150-j*2.4,152+j*4,159-j*2.4,.38);
L(q,107,170,141,191,.55);L(q,141,191,175,170,.55);
P(q,[[109,114],[134,129],[134,134],[109,119],[109,114]],.5);P(q,[[144,129],[169,114],[169,119],[144,134],[144,129]],.5);

call(q,139,62,157,59,216,'ANTENNA');call(q,213,114,225,76,267,'SOLAR ARRAY');call(q,168,148,192,182,266,'AVIONICS BAY');call(q,108,165,82,190,20,'FRAME RAILS');
// A separate exploded axonometric CubeSat assembly, modeled from original 3D geometry.
b.length=0;
label(b,'CUBESAT / EXPLODED ASSEMBLY',13,45);T(b,'ISOMETRIC VIEW  ·  COMPONENT STUDY',13,55,6.1);
function iso(x,y,z){return [104+.59*(x-y),139+.30*(x+y)-.70*z]}
function isoLine(o,A,B,w=.58,dash=false){L(o,...iso(...A),...iso(...B),w,dash)}
function face(o,verts,fill='#ededeb',w=.65){o.push({type:'f',pts:verts.map(p=>iso(...p)),fill,w})}
function box3(o,x0,y0,z0,x1,y1,z1,tones=['#e7e7e4','#d4d4d1','#f8f8f5']){
 const u=[x0,y0,z0],v=[x1,y0,z0],w=[x1,y1,z0],k=[x0,y1,z0],U=[x0,y0,z1],V=[x1,y0,z1],W=[x1,y1,z1],K=[x0,y1,z1];
 face(o,[v,w,W,V],tones[1]);face(o,[k,w,W,K],tones[0]);face(o,[U,V,W,K],tones[2]);
}
function hole3(o,x,y,z,r=2.7,w=.45){let pts=[];for(let i=0;i<=20;i++){let t=i*Math.PI/10;pts.push(iso(x+r*Math.cos(t),y+r*Math.sin(t),z))}P(o,pts,w)}
const balloons=[];function balloon(o,P,X,Y,n){balloons.push({o,p:iso(...P),X,Y,n})}
// Assembly axes and exploded alignment guides.
for(let x of [-34,34])for(let y of [-34,34]){isoLine(b,[x,y,-44],[x,y,81],.38,true)}
isoLine(b,[0,0,-51],[0,0,92],.42,true);
for(let x of [-34,34])for(let y of [-34,34]){hole3(b,x,y,-43,3.0,.45)}
// Bottom panel with four corner mounts and machined recesses.
box3(b,-39,-39,-47,39,39,-42);
for(let x of [-33,33])for(let y of [-33,33])hole3(b,x,y,-41.8,2.8,.7);
for(let x=-24;x<=24;x+=8){isoLine(b,[x,37,-42],[x,37,-47],.40)}
for(let i=-25;i<25;i+=5){isoLine(b,[i,-26,-41.9],[i,26,-41.9],.34)}
P(b,[iso(-29,-29,-41.7),iso(29,-29,-41.7),iso(29,29,-41.7),iso(-29,29,-41.7),iso(-29,-29,-41.7)],.7);
balloon(b,[36,36,-44],173,193,5);
// Main frame: twelve rails, corner posts, holes and repeated fasteners.
for(let x of [-36,31])for(let y of [-36,31]){box3(b,x,y,-26,x+5,y+5,17,['#d4d4d2','#bfbfbd','#f1f1ef']);for(let z=-21;z<15;z+=7){let p=iso(x+5,y+2.5,z);E(b,p[0],p[1],1,.9,.42)}}
for(let z of [-27,14]){box3(b,-36,-36,z,36,-31,z+5);box3(b,-36,31,z,36,36,z+5);box3(b,-36,-31,z,-31,31,z+5);box3(b,31,-31,z,36,31,z+5)}
// Internal board stack with traces, chip packages, headers and component pads.
function pcb(o,z,variant){box3(o,-29,-29,z-2,29,29,z,['#dcdcd9','#c8c8c5','#f5f5f0']);
 for(let x of [-25,25])for(let y of [-25,25])hole3(o,x,y,z+.1,2.15,.65);
 for(let r=0;r<7;r++){const x=-24+r*7;isoLine(o,[x,-20,z+.2],[x,-11,z+.2],.42);isoLine(o,[x,-11,z+.2],[x+3,-8,z+.2],.42);isoLine(o,[x+3,-8,z+.2],[x+3,17,z+.2],.42);}
 for(let i=0;i<6;i++){const y=-23+i*7;isoLine(o,[-22,y,z+.15],[-13,y,z+.15],.42);isoLine(o,[-13,y,z+.15],[-9,y+3,z+.15],.42);}
 box3(o,-12,-10,z,10,10,z+3,['#b6b6b3','#929291','#ddddda']);
 for(let i=0;i<7;i++){let x=-10+i*3;isoLine(o,[x,10,z+1],[x,13,z+.2],.55);isoLine(o,[x,-10,z+1],[x,-13,z+.2],.55);}
 for(let i=0;i<6;i++){let y=-8+i*3.2;isoLine(o,[10,y,z+1],[13,y,z+.2],.55);isoLine(o,[-12,y,z+1],[-15,y,z+.2],.55);}
 for(let i=0;i<5;i++){box3(o,17,-23+i*7,z,23,-19+i*7,z+2,['#bdbdb9','#aaaaa7','#e3e3df'])}
 for(let i=0;i<7;i++){box3(o,-26+i*7,20,z,-24+i*7,25,z+2,['#b7b7b2','#a2a29d','#e1e1dc'])}
 for(let i=0;i<4;i++){let p=iso(-18+i*6,-18,z+.4);E(o,p[0],p[1],.8,.65,.5)}
}
pcb(b,-12,0);pcb(b,25,1);balloon(b,[25,24,25],166,128,3);
// Camera payload and optical barrel mounted to the upper deck.
box3(b,-21,-17,42,21,17,45,['#deded9','#c2c2bc','#f4f4f0']);
box3(b,-14,-11,45,14,11,55,['#c7c7c3','#a9a9a4','#e9e9e5']);
for(let z of [55,59,63]){hole3(b,0,0,z,9.5,.8);hole3(b,0,0,z,6.4,.55)}
for(let i=0;i<8;i++){let t=i*Math.PI/4;isoLine(b,[9.5*Math.cos(t),9.5*Math.sin(t),55],[9.5*Math.cos(t),9.5*Math.sin(t),63],.45)}
balloon(b,[14,-11,55],178,104,2);
// Detached perforated lid; aperture, recessed screws, etched panel and edge thickness.
box3(b,-38,-38,77,38,38,81,['#dfdfdd','#c2c2bf','#f5f5f2']);
hole3(b,0,0,81.1,16,1);hole3(b,0,0,81.1,13,.55);
for(let x of [-31,31])for(let y of [-31,31]){hole3(b,x,y,81.2,3.2,.65);hole3(b,x,y,81.2,1.5,.4)}
for(let x=-20;x<=20;x+=5){isoLine(b,[x,32,81.1],[x+2,36,81.1],.38)}
balloon(b,[36,25,81],180,62,1);
// Detached solar array panels shown off the chassis, with individual photovoltaic cells and hinges.
function solar(o,x,side){
 const y0=-27,y1=27,z0=-24,z1=28;
 face(o,[[x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1]],'#dededb',.9);
 face(o,[[x+side*2,y0,z0],[x,y0,z0],[x,y0,z1],[x+side*2,y0,z1]],'#bcbcb9',.55);
 for(let i=0;i<7;i++)isoLine(o,[x,y0+i*9,z0],[x,y0+i*9,z1],.45);
 for(let i=0;i<7;i++)isoLine(o,[x,y0,z0+i*8.5],[x,y1,z0+i*8.5],.45);
 for(let z of [-16,18]){isoLine(o,[x,0,z],[side*39,0,z],.4,true);box3(o,x-2,-3,z-2,x+2,3,z+2,['#ccc','#aaa','#eee'])}
}
solar(b,-90,-1);solar(b,91,1);balloon(b,[-90,-10,12],17,112,6);balloon(b,[31,-31,7],180,150,4);
// Mounting hardware (exploded screws) and numbered BOM.
for(let [x,y] of [[-34,-34],[34,-34],[-34,34],[34,34]]){hole3(b,x,y,89,2.8,.6);hole3(b,x,y,87,2.6,.5);isoLine(b,[x,y,87],[x,y,82],.6)}
balloon(b,[-34,-34,89],24,68,7);
for(const {o,p,X,Y,n} of balloons){const ang=Math.atan2(Y-p[1],X-p[0]);L(o,...p,X-5*Math.cos(ang),Y-5*Math.sin(ang),.55);o.push({type:'balloon',x:X,y:Y,n});}
const tableX=192,tableY=70,tableW=76,row=11;
R(b,tableX,tableY,tableW,row*8,.65);L(b,tableX+12,tableY,tableX+12,tableY+row*8,.45);L(b,tableX+60,tableY,tableX+60,tableY+row*8,.45);
for(let i=1;i<8;i++)L(b,tableX,tableY+i*row,tableX+tableW,tableY+i*row,.45);
T(b,'ID',195,78,5.5,true);T(b,'COMPONENT',207,78,5.5,true);T(b,'QTY',253,78,5.5,true);
['Top cover','Optics pack','PCB assy','Frame assy','Base panel','Solar panel','Screw'].forEach((name,i)=>{T(b,String(i+1),197,tableY+row*(i+1)+8,6);T(b,name,207,tableY+row*(i+1)+8,5.9);T(b,String([1,1,2,1,1,2,4][i]),254,tableY+row*(i+1)+8,6)})
T(b,'EXPLODED ISO',194,174,6.6,true);T(b,'REF. VIEW / NTS',194,184,6.2);
T(b,'EXPLODED VIEW — NOT DIMENSIONAL',13,205,6.1,true);
L(b,13,214,267,214,.5);
// Bearing carrier with dimension chains and section hatching; separate locator flange and GD&T.
label(b,'BEARING CARRIER / SECTION A–A',13,226);
T(b,'AXIAL SECTION · mm',13,237,6.1);
const CL=277,scale=1.5;
L(b,11,CL,151,CL,.4,true);
// Shaft: Ø8 ends, Ø10 bearing seats, Ø12 central shoulder. 88 mm total.
P(b,[[15,271],[35,271],[35,269.5],[47,269.5],[47,268],[111,268],[111,269.5],[123,269.5],[123,271],[147,271],[147,283],[123,283],[123,284.5],[111,284.5],[111,286],[47,286],[47,284.5],[35,284.5],[35,283],[15,283],[15,271]],.95);
// Two 6000-size radial bearings (10 × 26 × 8), schematic rings and balls.
for(const x of [35,111]){
 for(const sign of [-1,1]){
  const y1=CL+sign*7.5,y2=CL+sign*10.5,y3=CL+sign*16.5,y4=CL+sign*19.5;
  R(b,x,Math.min(y1,y2),12,3,.7);
  R(b,x,Math.min(y3,y4),12,3,.7);
  E(b,x+6,CL+sign*13.5,2.8,2.8,.65);
 }
}
// Continuous sectioned housing, shoulders and relief; ring seats Ø26.
for(const sign of [-1,1]){
 const y=CL+sign*24,seat=CL+sign*19.5,relief=CL+sign*21;
 P(b,[[29,y],[129,y],[129,seat],[123,seat],[123,relief],[47,relief],[47,seat],[29,seat],[29,y]],.8);
 for(let x=30;x<=125;x+=4)L(b,x,y,x+3,seat,.32);
}
dimH(b,29,129,312,301,'66.7 REF');
dimH(b,15,147,326,283,'88');
P(b,[[41,263.5],[49,246],[90,246]],.5);T(b,'2× BEARING 6000',52,243,6.1);
P(b,[[117,253],[132,246],[150,246]],.5);T(b,'HOUSING',120,243,5.8);
T(b,'BEARING: Ø10 × Ø26 × 8',13,338,6.3);
T(b,'SHAFT SEAT Ø10 NOM. / FIT TBD',13,347,5.9);
// Independent rectangular locator flange; all nominal dimensions derived at 2 units/mm.
label(b,'FLANGE / FRONT',164,226);
const xx=218,yy=272;
R(b,178,242,80,60,.9);E(b,xx,yy,22,22,.75);E(b,xx,yy,10,10,.85);
for(let x of [188,248])for(let y of [252,292]){E(b,x,y,3.2,3.2,.75);L(b,x-5,y,x+5,y,.35,true);L(b,x,y-5,x,y+5,.35,true)}
L(b,173,yy,263,yy,.38,true);L(b,xx,238,xx,307,.38,true);
// Envelope and basic hole location relative to lower and left datum edges.
dimH(b,178,258,235,242,'40');
dimV(b,242,302,265,258,'30');


function datum(o,x,y,name,side){const end=x+side*8;P(o,[[x,y],[x+side*4,y-2.5],[x+side*4,y+2.5],[x,y]],.65);L(o,x+side*4,y,end,y,.5);R(o,side<0?end-8:end,y-4.5,8,9,.6);T(o,name,side<0?end-6:end+2,y+2.3,6.2,true)}
// A mounting face specified separately; B left edge, C bottom edge.
datum(b,178,268,'B',-1);
P(b,[[257,302],[254.5,306],[259.5,306],[257,302]],.6);L(b,257,306,257,312,.5);R(b,253,312,8,9,.6);T(b,'C',255,319,6.2,true);
P(b,[[188,292],[174,309],[174,314]],.5);
T(b,'4× Ø3.2 THRU',169,321,6.1,true);P(b,[[225,279],[239,307],[245,307]],.45);T(b,'Ø10 THRU',215,315,5.8);
R(b,170,330,13,10,.6);R(b,183,330,29,10,.6);R(b,212,330,11,10,.6);R(b,223,330,11,10,.6);R(b,234,330,11,10,.6);
E(b,176.5,335,2.7,2.7,.6);L(b,172.5,335,180.5,335,.55);L(b,176.5,331,176.5,339,.55);T(b,'Ø0.10',186,337,6.2);T(b,'A',215,337,6.3,true);T(b,'B',226,337,6.3,true);T(b,'C',237,337,6.3,true);
T(b,'A: REAR FACE',164,346,5.8);T(b,'BASIC X: 5, 35 · Y: 5, 25',164,352,5.6);
// Sheet notes and title block.
R(b,13,354,254,15,.65);L(b,150,354,150,369,.5);T(b,'CONCEPT / MECHANICAL ASSEMBLIES',17,364,6.0,true);T(b,'UNITS: mm  ·  NTS',155,364,6);
// FIRST SPREAD: original systems engineering review notes and verification planning.
const sysOps=[],testOps=[];
function H(o,s,x,y,n=9){o.push({type:'t',s,x,y,n,hand:true})}
function checkbox(o,x,y,s,checked=false){R(o,x,y-6,6,6,.65);if(checked)P(o,[[x+1,y-3],[x+3,y-1],[x+7,y-7]],.8);H(o,s,x+11,y,8.5)}
function pageRule(o,y){L(o,13,y,267,y,.55)}
function cellText(o,s,x,y,n=6.9,bold=false){T(o,s,x,y,n,bold)}
const v=sysOps;
label(v,'SYSTEMS ENGINEERING / V-MODEL',13,45);
T(v,'CONOPS → REQUIREMENTS → REALIZATION → V&V',13,55,6.1);
const vLeft=[[12,62,'Stakeholder','needs'],[34,88,'System','requirements'],[56,114,'Subsystem','requirements'],[78,140,'Detailed','design']];
const vRight=[[204,62,'Mission','validation'],[182,88,'System','verification'],[160,114,'Integration','& test'],[147,140,'Component','verification']];
function vnode(o,x,y,a,b){R(o,x,y,64,19,.70);T(o,a,x+4,y+8,6.6,true);T(o,b,x+4,y+15,6.3)}
for(let i=0;i<4;i++){
 const [x,y,a,b]=vLeft[i], [X,Y,c,d]=vRight[i];vnode(v,x,y,a,b);vnode(v,X,Y,c,d);
 L(v,x+64,y+9.5,X,Y+9.5,.40,true);
 if(i<3){arrow(v,x+32,y+19,vLeft[i+1][0]+32,vLeft[i+1][1],.6);arrow(v,vRight[i+1][0]+32,vRight[i+1][1],X+32,Y+19,.6);}
}
vnode(v,108,166,'Build /','implement');arrow(v,110,159,130,166,.6);arrow(v,150,166,179,159,.6);
H(v,'Trace each shall statement to verification evidence',17,197,8.7);
pageRule(v,204);label(v,'REQUIREMENTS TRACEABILITY',13,215);T(v,'DESIGN TARGETS / REV A',13,224,6.2);
const cols=[13,60,220,267],topY=230,rh=14;
R(v,cols[0],topY,254,rh*6,.65);for(let k=1;k<3;k++)L(v,cols[k],topY,cols[k],topY+rh*6,.5);
for(let i=1;i<6;i++)L(v,cols[0],topY+i*rh,cols[3],topY+i*rh,.45);
cellText(v,'REQ ID',17,240,6.5,true);cellText(v,'SHALL / ACCEPTANCE',64,240,6.5,true);cellText(v,'METHOD',224,240,6.5,true);
const reqs=[['SYS-001','Mass ≤ 1.0 kg','I'],['SYS-002','Average power ≤ 5 W','T'],['STR-003','Survive specified mechanical loads','A / T'],['THM-004','Operate at thermal limits (TBD)','T'],['INT-005','Meet released interface drawing','I']];
reqs.forEach((r,i)=>{const y=topY+rh*(i+1)+10;cellText(v,r[0],17,y,6.3);cellText(v,r[1],64,y,6.7);cellText(v,r[2],226,y,6.7)});
T(v,'I: inspection    A: analysis    T: test',13,325,6.5);
H(v,'Close the loop: attach DVP&R evidence to each ID.',13,337,9.0);
H(v,'Open: interface loads • thermal envelope • power margin',13,350,8.5);
checkbox(v,14,363,'Baseline ICD before CDR');
const j=testOps;
label(j,'MATERIAL / STRUCTURE TRADE STUDY',13,45);
T(j,'RATING 1–5    ·    WEIGHTED TOTAL / 5',13,55,6.2);
const c=[13,84,116,155,186,216,267],rY=61,rowH=12;
R(j,c[0],rY,254,rowH*4,.65);for(let i=1;i<c.length-1;i++)L(j,c[i],rY,c[i],rY+rowH*4,.4);for(let i=1;i<4;i++)L(j,c[0],rY+i*rowH,c[c.length-1],rY+i*rowH,.45);
['CONCEPT','MASS','STIFF.','LEAD','COST','TOTAL'].forEach((h,i)=>T(j,h,c[i]+3,rY+8,5.8,true));
const alternatives=[['Machined Al',4,5,4,4,'4.35'],['Printed polymer',5,2,5,5,'3.95'],['CFRP laminate',5,5,2,2,'3.95']];
alternatives.forEach((r,i)=>{r.forEach((x,k)=>T(j,String(x),c[k]+3,rY+rowH*(i+1)+8,k===0?6.4:6.8,k===5&&i===0));});
T(j,'Weights: 0.30 / 0.35 / 0.20 / 0.15',13,118,6.3);
H(j,'Select Al for baseline; revisit after mass update.',13,129,9.0);pageRule(j,134);
label(j,'LIMIT LOAD / FREE BODY DIAGRAM',13,145);
 // A free-body block with four equally loaded attachment points and eccentricity.
R(j,28,164,79,39,.85);for(let x of [34,101]){E(j,x,170,3.2,3.2,.7);E(j,x,197,3.2,3.2,.7);}
for(let x of [34,101])arrow(j,x,164,x,151,.75);
arrow(j,67.5,180,67.5,210,.85);E(j,67.5,183,2.5,2.5,.6);
L(j,65,183,70,183,.4);L(j,67.5,180.5,67.5,185.5,.4);
T(j,'R/2',20,156,6.0);T(j,'R/2',104,156,6.0);T(j,'CG',71,180,6.1);T(j,'F = ma',72,211,6.5);
T(j,'CENTRIC CASE: R = F',20,224,6.3);
H(j,'m = 0.85 kg   a = 12g (example)',124,160,8.9);
H(j,'F = 0.85 × 12 × 9.81 ≈ 100 N',124,172,8.9);
H(j,'4 bolts: Rbolt ≈ 25 N each',124,184,8.9);
H(j,'Separate cantilever: e = 40 mm',124,194,8.5);
H(j,'M = Fe = 100 × 0.04 = 4 N·m',124,205,8.4);
T(j,'σ = M/Z = 4000/80 = 50 MPa',124,216,6.7);
T(j,'Z = 80 mm³ (assumed); check with FEA.',124,225,6.0);
pageRule(j,231);label(j,'VERIFICATION / TEST READINESS',13,241);
const xcol=[13,61,207,267],ty=246,rr=14;R(j,13,ty,254,rr*3,.65);for(let i=1;i<3;i++){L(j,xcol[i],ty,xcol[i],ty+rr*3,.45);L(j,13,ty+i*rr,267,ty+i*rr,.45)}
T(j,'TEST',17,255,6.3,true);T(j,'ACCEPTANCE / EVIDENCE',65,255,6.2,true);T(j,'REQ ID',211,255,6.3,true);
T(j,'SHOCK',17,269,6.7);T(j,'Meet SRS; no damage; function',65,269,6.5);T(j,'STR-003',211,269,6.3);
T(j,'TVAC',17,283,6.7);T(j,'Thermal operation per test plan',65,283,6.5);T(j,'THM-004',211,283,6.3);
H(j,'TO DO / PROCUREMENT',13,302,10.1);
checkbox(j,14,314,'Shock: fixture review + accelerometer locations');
checkbox(j,14,325,'TVAC: confirm dwell, limits, TC map & pre/post test');
checkbox(j,14,336,'Call vendor: quote, certs, lead time');
checkbox(j,14,347,'Order Al stock, fasteners & thermal straps');
checkbox(j,14,358,'Update BOM rev B / schedule chamber / TRR');
const lastRender=new WeakMap();
function renderOps(canvas,ops,p,color='#262626'){
 const n=Math.min(ops.length,Math.floor(p*ops.length));
 const previous=lastRender.get(canvas)||0;if(n===previous)return;
 let start=previous;
 const g=canvas.getContext('2d'),rg=canvas===left?rocketInk.getContext('2d'):null;
 if(n<previous){g.clearRect(0,0,canvas.width,canvas.height);if(rg)rg.clearRect(0,0,rocketInk.width,rocketInk.height);start=0;}
 for(const ctx of [g,rg])if(ctx){ctx.setTransform(canvas.width/280,0,0,canvas.height/380,0,0);ctx.lineCap='round';ctx.lineJoin='round';}
 for(let i=start;i<n;i++){
 const o=ops[i],t=1;const ctx=rg&&o.rocket?rg:g;
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=o.w||.65;ctx.globalAlpha=1;ctx.setLineDash(o.dash?[4,2,1,2]:[]);
 if(o.type==='l'){ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(mix(o.x,o.X,t),mix(o.y,o.Y,t));ctx.stroke()}else if(o.type==='e'){ctx.beginPath();ctx.ellipse(o.x,o.y,o.rx,o.ry,0,0,Math.PI*2*t);ctx.stroke()}else if(o.type==='f'){ctx.globalAlpha=t;ctx.beginPath();o.pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=o.fill;ctx.fill();ctx.stroke();}else if(o.type==='balloon'){ctx.globalAlpha=t;ctx.beginPath();ctx.arc(o.x,o.y,5,0,Math.PI*2);ctx.fillStyle='#f4f4f1';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.65;ctx.stroke();ctx.fillStyle=color;ctx.font='700 6.5px Inter, Arial, sans-serif';ctx.textAlign='center';ctx.fillText(String(o.n),o.x,o.y+2.25);ctx.textAlign='left';}else{ctx.globalAlpha=t;ctx.font=(o.bold?'700 ':'400 ')+o.n+'px '+(o.hand?'Caveat, cursive':'Inter, Arial, sans-serif');ctx.textAlign=o.align||'left';if(o.knockout){const tw=ctx.measureText(o.s).width;ctx.fillStyle='#f4f4f1';ctx.fillRect(o.align==='center'?o.x-tw/2-1:o.x-1,o.y-o.n-1,tw+2,o.n+2);ctx.fillStyle=color;}ctx.fillText(o.s,o.x,o.y);ctx.textAlign='left';}
 }
 for(const ctx of [g,rg])if(ctx){ctx.setLineDash([]);ctx.globalAlpha=1;}
 lastRender.set(canvas,n);
}
const pixelRocket=(()=>{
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
function render(ctx,p,h,time=0,mode='light',catchAge=Infinity,reduced=false,scrollBoost=0){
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
 let len=rnd((12+[0,4,2][frame]+16*(reduced?0:clamp(scrollBoost)))*power);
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
// Invert the descent curve so a dragged rocket stays under the pointer,
// including the gentle slowdown as the booster reaches the catching arms.
function progressAtY(y,h){
 const end=Math.max(6,h-TH-3+21),travel=end-6;
 if(travel<=0)return 0;
 const q=clamp((y-6)/travel);
 if(q<=.78||q>=1)return q;
 let lo=0,hi=1;
 const target=(q-.78)/.22;
 for(let i=0;i<26;i++){
  const t=(lo+hi)/2;
  if(t+t*t-t*t*t<target)lo=t;else hi=t;
 }
 return .78+.22*(lo+hi)/2;
}

return {render,geometry,progressAtY,W,BH,TH};})();
const sprite=document.createElement('canvas');sprite.width=74;sprite.height=112;
let lastRocketFrame='';
function rocketPaint(morph,flame){
 const mode=document.documentElement.dataset.theme==='dark'?'dark':'light';
 const key=morph>=.999?mode+'|'+Math.floor(current*dur/100):'';
 if(key&&key===lastRocketFrame)return;lastRocketFrame=key;
 const g=actor.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,82,300);
 // The original sheet's elevation is transferred without changing its geometry.
 if(morph<.999){g.save();g.translate(-19,-45);
 g.globalAlpha=1-morph;g.strokeStyle='#282828';g.lineCap='round';g.lineJoin='round';
 for(const o of rocketDrawing){g.lineWidth=o.w||.65;g.beginPath();if(o.type==='l'){g.moveTo(o.x,o.y);g.lineTo(o.X,o.Y);}else if(o.type==='e'){g.ellipse(o.x,o.y,o.rx,o.ry,0,0,Math.PI*2);}g.stroke();}
 g.restore();}
 // Exact original four-color pixel sprite from the portfolio's rocket renderer.
 const sg=sprite.getContext('2d');pixelRocket.render(sg,0,112,current*dur,mode,Infinity,false,0);
 g.save();g.globalAlpha=morph;g.imageSmoothingEnabled=false;
 g.drawImage(sprite,25,6,24,100,5,0,72,300);
 g.restore();
}
function flightPoint(p,w,h,sc){
 const sp=1.18,srcX=mobileIntro&&mobileLayout?mobileLayout.bx+60*mobileLayout.s:w*.5+(254-480)*sc*sp,srcY=mobileIntro&&mobileLayout?mobileLayout.by+195*mobileLayout.s:h*.5+(276-270)*sc*sp;
 if(!landing){
 const realRail=document.getElementById('chopstick-rocket'),r=realRail?.getBoundingClientRect();
 const usable=r&&r.width>0&&!realRail.classList.contains('is-unavailable');
 const fallbackWidth=w<=480?36:w<=900?46:60;
 const scale=usable?r.width/74:mobileIntro?fallbackWidth/74:Math.min(1,w/960)*.6;
 landing={tx:usable?r.left+r.width/2:mobileIntro?w-fallbackWidth/2-1:w-26*scale-6,finalH:100*scale,endY:(usable?r.top:mobileIntro?78:70)+56*scale};
 }
 const {tx,finalH,endY}=landing;
 // Upright departure, long shallow arc, and an upright soft arrival.
 const x=mix(srcX,tx,smooth(p));
 const arc=Math.sin(Math.PI*p);
 const y=mix(srcY,endY,smooth(p))-h*.075*arc;
 const rotation=70*Math.sin(Math.PI*p)*Math.pow(1-p,.25);
 const H=mix(300*sc*(mobileIntro?1:sp),finalH,smooth(Math.min(1,p*1.6)));
 return{x,y,rotation,H,finalH,endY,tx};
}
function drawTrail(p,w,h,sc,pulse=null){
 const device=1,W=Math.round(w*device),H=Math.round(h*device);if(trail.width!==W||trail.height!==H){trail.width=W;trail.height=H}
 const g=trail.getContext('2d');g.setTransform(device,0,0,device,0,0);g.clearRect(0,0,w,h);
 if(pulse&&pulse.progress>0&&pulse.progress<1){
   // One canvas, a soft rim in three strokes; no extra full-screen animation layer.
   const {x,y,radius,progress}=pulse,alpha=Math.sin(Math.PI*progress);
   if(radius>1){
     for(const [width,opacity,color] of [[28,.05,'59,130,246'],[12,.14,'59,130,246'],[3,.38,'160,220,255']]){
       g.strokeStyle='rgba('+color+','+(alpha*opacity)+')';g.lineWidth=width;
       g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.stroke();
     }
   }
   return;
 }
 if(p<=0||p>=1)return;
 const alpha=Math.sin(Math.PI*p),span=Math.min(.30,p);g.lineCap='round';g.lineJoin='round';
 for(let i=0;i<16;i++){let a=p-span+span*i/16,b=p-span+span*(i+1)/16;let A=flightPoint(a,w,h,sc),B=flightPoint(b,w,h,sc),op=(i/16)*alpha;
 g.strokeStyle='rgba(59,130,246,'+(op*.38)+')';g.lineWidth=8*(i/16)+1;g.beginPath();g.moveTo(A.x-Math.sin(A.rotation*Math.PI/180)*A.H*.40,A.y+Math.cos(A.rotation*Math.PI/180)*A.H*.40);g.lineTo(B.x-Math.sin(B.rotation*Math.PI/180)*B.H*.40,B.y+Math.cos(B.rotation*Math.PI/180)*B.H*.40);g.stroke();
 g.strokeStyle='rgba(172,223,255,'+(op*.8)+')';g.lineWidth=2;g.beginPath();g.moveTo(A.x-Math.sin(A.rotation*Math.PI/180)*A.H*.40,A.y+Math.cos(A.rotation*Math.PI/180)*A.H*.40);g.lineTo(B.x-Math.sin(B.rotation*Math.PI/180)*B.H*.40,B.y+Math.cos(B.rotation*Math.PI/180)*B.H*.40);g.stroke();}
}

const makeSheet=()=>{const c=document.createElement('canvas');c.width=560;c.height=760;return c;};
const curlFront=makeSheet(),curlBack=makeSheet();
let paperBase=null;
function updateSheetFace(tex,drawing,title){
 if(!paperBase){
   paperBase=makeSheet();const base=paperBase.getContext('2d');base.scale(2,2);
   base.fillStyle='#f4f4f1';base.fillRect(0,0,280,380);
   const dot=document.createElement('canvas');dot.width=7;dot.height=7;const dg=dot.getContext('2d');
   dg.fillStyle='rgba(122,122,122,.16)';dg.beginPath();dg.arc(3.5,3.5,.42,0,Math.PI*2);dg.fill();
   base.fillStyle=base.createPattern(dot,'repeat');base.fillRect(0,0,280,380);
 }
 const g=tex.getContext('2d');g.setTransform(2,0,0,2,0,0);g.drawImage(paperBase,0,0,280,380);
 g.drawImage(drawing,0,0,280,380);g.fillStyle='#505050';g.font='7.5px monospace';g.fillText(title,17,25);
 g.strokeStyle='#a4a4a4';g.lineWidth=.5;g.beginPath();g.moveTo(17,33);g.lineTo(263,33);g.stroke();
 g.strokeStyle='#adadab';g.strokeRect(.25,.25,279.5,379.5);
}
const STRIPS=16,ROWS=2,PAGE_W=280,PAGE_H=380;
// A continuous inextensible paper surface: integrate the local bending
// angle across the sheet instead of rotating an entire rigid plane.
function curlMesh(p){
 const lift=Math.sin(Math.PI*p),bend=1.23*lift;
 const vertices=[];
 for(let iy=0;iy<=ROWS;iy++){
  const v=iy/ROWS,row=[],skew=.42*lift*(.5-v);
  let x=0,z=0;
  for(let ix=0;ix<=STRIPS;ix++){
   const u=ix/STRIPS;
   if(ix){const m=(ix-.5)/STRIPS;
    const theta=clamp((Math.PI*p + bend*(2*m-.79)+skew*m)/Math.PI)*Math.PI;
    x+=PAGE_W/STRIPS*Math.cos(theta);z+=PAGE_W/STRIPS*Math.sin(theta);
   }
   // Slight lag between upper and lower corners, with a gentle tip ripple.
   const ripple=8*lift*u*u*Math.sin(2*Math.PI*v+4*p);
   const y=v*PAGE_H+ripple;
   const perspective=1180/(1180-z);
   row.push({x:340+x*perspective,y:100+190+(y-190)*perspective,z,u,v});
  }
  vertices.push(row);
 }
 return vertices;
}
function traceQuad(g,pts){g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let k=1;k<pts.length;k++)g.lineTo(pts[k].x,pts[k].y);g.closePath();}
function drawTexTriangle(g,tex,p0,p1,p2,back){
 const S=[p0,p1,p2].map(q=>[(back?1-q.u:q.u)*PAGE_W,q.v*PAGE_H]);
 const [u0,v0]=S[0],[u1,v1]=S[1],[u2,v2]=S[2];
 const du1=u1-u0,dv1=v1-v0,du2=u2-u0,dv2=v2-v0,det=du1*dv2-du2*dv1;
 if(Math.abs(det)<1e-8)return;
 const dx1=p1.x-p0.x,dy1=p1.y-p0.y,dx2=p2.x-p0.x,dy2=p2.y-p0.y;
 const a=(dx1*dv2-dx2*dv1)/det,b=(dy1*dv2-dy2*dv1)/det,c=(dx2*du1-dx1*du2)/det,d=(dy2*du1-dy1*du2)/det;
 const e=p0.x-a*u0-c*v0,f=p0.y-b*u0-d*v0;
 if(Math.abs(a*d-b*c)<.0001)return;
 // Slight overlap between adjacent triangles suppresses raster seams.
 const pts=[p0,p1,p2],cx=(p0.x+p1.x+p2.x)/3,cy=(p0.y+p1.y+p2.y)/3;
 const expanded=pts.map(q=>{const dx=q.x-cx,dy=q.y-cy,len=Math.hypot(dx,dy)||1;return{x:q.x+.70*dx/len,y:q.y+.70*dy/len};});
 g.save();traceQuad(g,expanded);g.clip();g.transform(a,b,c,d,e,f);const minX=Math.max(0,Math.min(u0,u1,u2)-4),maxX=Math.min(PAGE_W,Math.max(u0,u1,u2)+4),minY=Math.max(0,Math.min(v0,v1,v2)-4),maxY=Math.min(PAGE_H,Math.max(v0,v1,v2)+4);g.drawImage(tex,minX*2,minY*2,(maxX-minX)*2,(maxY-minY)*2,minX,minY,maxX-minX,maxY-minY);g.restore();
}
let lastCurl=-1;
function drawPageCurl(p){
 const active=p>.001&&p<.999;
 turn.style.visibility=active?'hidden':'visible';curlCanvas.style.opacity=active?'1':'0';
 if(!active){lastCurl=-1;return;}
 // Update the deformed mesh at up to 30 fps; all camera transforms remain RAF-driven.
 const frame=Math.floor(current*dur/(viewport.w<700?33:16.5));if(frame===lastCurl)return;lastCurl=frame;
 if(!curlFront.ready){updateSheetFace(curlFront,review,'DESIGN & VERIFICATION');curlFront.ready=true;}
 updateSheetFace(curlBack,left,'AEROSPACE SYSTEMS');
 if(rocketInk)curlBack.getContext('2d').drawImage(rocketInk,0,0,280,380);
 const g=curlCanvas.getContext('2d');g.setTransform(1.25,0,0,1.25,0,0);g.clearRect(0,0,680,580);
 const mesh=curlMesh(p),lift=Math.sin(Math.PI*p);
 // A soft moving shadow establishes the lifted paper's separation from the lower spread.
 g.save();
 const tip=mesh[Math.floor(ROWS/2)][STRIPS],shadowX=tip.x;
 g.translate((340+shadowX)*.5+8,290+10*lift);g.scale(Math.max(9,Math.abs(shadowX-340)*.48),181);
 const shadow=g.createRadialGradient(0,0,.2,0,0,1);shadow.addColorStop(0,'rgba(0,0,0,'+(.26*lift)+')');shadow.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore();
 // Painter's ordering in depth allows the curled tip to occlude the earlier fold.
 const cells=[];
 for(let iy=0;iy<ROWS;iy++)for(let ix=0;ix<STRIPS;ix++){
  const q0=mesh[iy][ix],q1=mesh[iy][ix+1],q2=mesh[iy+1][ix+1],q3=mesh[iy+1][ix];
  const facing=(q1.x-q0.x)*(q3.y-q0.y)-(q1.y-q0.y)*(q3.x-q0.x);
  const theta=Math.atan2(q1.z-q0.z,(q1.x-q0.x));
  cells.push({pts:[q0,q1,q2,q3],back:facing<0,depth:(q0.z+q1.z+q2.z+q3.z)/4,theta});
 }
 cells.sort((a,b)=>a.depth-b.depth);
 for(const cell of cells){
  const [a,b,c,d]=cell.pts,tex=cell.back?curlBack:curlFront;
  drawTexTriangle(g,tex,a,b,c,cell.back);drawTexTriangle(g,tex,a,c,d,cell.back);
  const side=Math.abs(Math.sin(cell.theta));
  const shade=lift*(.06+.22*side+.05*(cell.back?1:0));
  g.fillStyle='rgba(28,30,32,'+shade+')';traceQuad(g,cell.pts);g.fill();
 }
 // Thin paper edge at the moving free end; fades naturally as the page lies flat.
 g.save();g.lineWidth=.72;g.strokeStyle='rgba(95,95,92,'+(.48*lift)+')';g.beginPath();
 for(let iy=0;iy<=ROWS;iy++){const q=mesh[iy][STRIPS];if(iy===0)g.moveTo(q.x,q.y);else g.lineTo(q.x,q.y);}g.stroke();g.restore();
}

// Portrait-only renderer. Reuses the approved vector drawings & exact pixel rocket;
// textures are rendered once, only the turning sheet is repainted during a curl.
let mobileCanvas=null,mobileCtx=null,mobileLayout=null,mobileKey='',mobileCover=null,mobileBlank=null;
const mobileSheets=new Map();
const mobileTitles=['SYSTEMS ENGINEERING','DESIGN & VERIFICATION','MECHANICAL DESIGN','AEROSPACE SYSTEMS'];
function mobileTexture(index,withoutRocket=false){
 const key=index+(withoutRocket?'base':'full');
 if(mobileSheets.has(key))return mobileSheets.get(key);
 const ink=makeSheet(),tex=makeSheet(),ops=[v,j,b,a][index];
 renderOps(ink,withoutRocket?ops.filter(o=>!o.rocket):ops,1);
 updateSheetFace(tex,ink,mobileTitles[index]);mobileSheets.set(key,tex);
 // No need to keep the intermediate drawing once its sheet is composited.
 ink.width=ink.height=1;
 return tex;
}
function mobileCoverTexture(){
 if(mobileCover)return mobileCover;
 const c=makeSheet(),g=c.getContext('2d');g.scale(2,2);
 g.fillStyle='#1c1c1c';g.fillRect(0,0,280,380);
 g.fillStyle='#242424';for(let x=0;x<280;x+=4)g.fillRect(x,0,1,380);
 g.fillStyle='#101010';g.fillRect(0,0,8,380);g.fillRect(251,0,13,380);
 g.strokeStyle='#555';g.strokeRect(.5,.5,279,379);
 g.fillStyle='#bcbcbc';g.fillRect(27,36,33,1);
 g.font='600 16px Inter,Arial,sans-serif';g.fillText('Alvin Reji',27,61);
 g.font='10px monospace';g.fillText('ENGINEERING',27,85);g.fillText('NOTEBOOK',27,100);
 g.font='600 70px Inter,Arial,sans-serif';g.fillText('AR',27,344);
 return mobileCover=c;
}
function setupMobile(){
 if(!mobileIntro)return;
 root.classList.add('nb-portrait');
 // Do not allocate or paint the desktop spread on mobile.
 world.style.display='none';
 mobileCanvas=document.createElement('canvas');mobileCanvas.className='nb-mobile-sheet';
 mobileCanvas.setAttribute('aria-hidden','true');scene.appendChild(mobileCanvas);
 mobileCtx=mobileCanvas.getContext('2d',{alpha:true});
 if(!mobileCtx)throw Error('Portrait notebook canvas unavailable');
}
function sizeMobile(w,h){
 if(!mobileIntro||!mobileCanvas||w<=0||h<=0)return;
 const dpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1250000/(w*h)));
 const bw=Math.max(1,Math.min(w*.795,(Math.max(1,h-90))*280/380,410)),bh=bw*380/280;
 mobileLayout={w,h,dpr,bw,bh,bx:(w-bw)/2,by:(h-bh)/2,s:bw/280};
 const cw=Math.max(1,Math.round(w*dpr)),ch=Math.max(1,Math.round(h*dpr));
 if(mobileCanvas.width!==cw||mobileCanvas.height!==ch){mobileCanvas.width=cw;mobileCanvas.height=ch;}
 mobileCanvas.style.width=w+'px';mobileCanvas.style.height=h+'px';
 mobileKey='';
}
function mobileDesk(g,m){
 const {w,h,bx,by,bw,bh}=m;
 g.clearRect(0,0,w,h);
 // Paint only the notebook and pencil; the desk gradient is a static CSS background.
 g.save();g.translate(Math.min(w-12,bx+bw+15),by+bh*.28);g.rotate(.12);
 g.fillStyle='#151515';g.fillRect(-3,5,6,bh*.43);
 g.fillStyle='#a0a0a0';g.fillRect(-2,9,2,bh*.42);
 g.fillStyle='#bdbdbd';g.beginPath();g.moveTo(-3,5);g.lineTo(0,-7);g.lineTo(3,5);g.closePath();g.fill();g.restore();
 g.save();g.shadowColor='#0009';g.shadowBlur=15;g.shadowOffsetY=10;g.fillStyle='#151515';g.fillRect(bx-3,by+2,bw+6,bh+8);g.restore();
 for(let i=0;i<4;i++){g.fillStyle=i%2?'#b7b7b5':'#d2d2cf';g.fillRect(bx+1,by+bh+i*2,bw,2);}
}
function mobileSheet(g,m,tex){g.drawImage(tex,m.bx,m.by,m.bw,m.bh);g.fillStyle='#0000001c';g.fillRect(m.bx,m.by,3,m.bh);}
function mobileFlip(g,m,outgoing,incoming,p){
 mobileSheet(g,m,incoming);
 const q=smooth(p),lift=Math.sin(Math.PI*q),strips=18,{bx,by,bw,bh}=m;
 if(!mobileBlank){mobileBlank=makeSheet();updateSheetFace(mobileBlank,makeSheet(),'');}
 // Each strip bends with a different local slope, rather than a rigid 3D rectangle.
 for(let k=0;k<strips;k++){
  const u=k/strips,u1=(k+1)/strips;
  const x0=bx+bw*(u*Math.cos(Math.PI*q)+.095*lift*Math.sin(Math.PI*u));
  const x1=bx+bw*(u1*Math.cos(Math.PI*q)+.095*lift*Math.sin(Math.PI*u1));
  const x=Math.min(x0,x1),width=Math.max(.2,Math.abs(x1-x0)+.5),height=bh*(1+.10*lift*(u+.2)),y=by-(height-bh)/2;
  const tex=q<.5?outgoing:mobileBlank,source=(q<.5?k:strips-k-1)*tex.width/strips;
  g.drawImage(tex,source,0,Math.min(tex.width-source,tex.width/strips+1),tex.height,x,y,width,height);
  g.fillStyle='rgba(0,0,0,'+(.13*lift*(1-u*.5))+')';g.fillRect(x,y,width,height);
 }
}
function drawMobile(t){
 current=t;const m=mobileLayout;if(!m)return;
 const time=t*dur/1000,launch=clamp((time-3.68)/.68),reveal=clamp((time-4.36)/.74);
 let page=-1,turn=-1,p=0,base=false;
 if(time<=0){page=-1;}
 else if(time<.47){turn=0;p=time/.47;}
 else if(time<1.15){page=0;}
 else if(time<1.43){turn=1;p=(time-1.15)/.28;}
 else if(time<2){page=1;}
 else if(time<2.28){turn=2;p=(time-2)/.28;}
 else if(time<2.88){page=2;}
 else if(time<3.16){turn=3;p=(time-2.88)/.28;}
 else {page=3;base=time>=3.68;}
 // Stable pages are never rerasterized per animation frame.
 const key=turn<0?'p'+page+'|'+base:'t'+turn+'|'+Math.round(p*60);
 if(!sceneGone&&key!==mobileKey){
  mobileKey=key;const g=mobileCtx;g.setTransform(m.dpr,0,0,m.dpr,0,0);mobileDesk(g,m);
  if(turn>=0)mobileFlip(g,m,turn===0?mobileCoverTexture():mobileTexture(turn-1),mobileTexture(turn),p);
  else mobileSheet(g,m,page<0?mobileCoverTexture():mobileTexture(page,base));
 }
 if(time<3.68)return;
 const pos=flightPoint(launch,m.w,m.h,m.s),height=pos.H,width=height*82/300;
 actor.style.width=width+'px';actor.style.height=height+'px';
 actor.style.transform='translate('+(pos.x-width/2)+'px,'+(pos.y-height/2)+'px) rotate('+pos.rotation+'deg)';
 actor.style.opacity='1';rocketPaint(smooth((time-3.68)/.29),Math.sin(Math.PI*launch));
 if(time>=4.25)resumeBackground();
 let pulse=null;
 if(time>=4.36&&!sceneGone){
  const arrival=flightPoint(1,m.w,m.h,m.s);
  const radius=(Math.max(Math.hypot(arrival.x,arrival.y),Math.hypot(m.w-arrival.x,arrival.y),Math.hypot(arrival.x,m.h-arrival.y),Math.hypot(m.w-arrival.x,m.h-arrival.y))+30)*smooth(reveal);
  if(reveal>=1){sceneGone=true;scene.style.display='none';}
  else{
   const mask='radial-gradient(circle at '+arrival.x+'px '+arrival.y+'px, transparent '+Math.max(0,radius-12)+'px, #000 '+(radius+12)+'px)';
   if(typeof CSS!=='undefined'&&!CSS.supports('mask-image',mask)&&!CSS.supports('-webkit-mask-image',mask))scene.style.opacity=String(1-smooth(reveal));
   else{scene.style.maskImage=mask;scene.style.webkitMaskImage=mask;}
   pulse={x:arrival.x,y:arrival.y,radius,progress:reveal};
  }
 }
 // One low-resolution trail canvas, reused only for the brief reveal.
 if(pulse)drawTrail(1,m.w,m.h,m.s,pulse);
}

function draw(t){
 if(mobileIntro){drawMobile(t);return;}
 current=t;const {w,h,sc}=viewport;if(!w||!h)return;
 const opening=1-Math.pow(1-clamp(t/.135),2.2),planDraw=smooth((t-.08)/.18),flipRaw=clamp((t-.325)/.125),flip=flipRaw*flipRaw*(3-2*flipRaw),drawing=smooth((t-.40)/.21),launch=clamp((t-.66)/.165);
 // Camera and paper stay in place. Once the launch begins, only the rocket moves.
 if(!sceneGone&&t<.71){
   const spread=1+.18*smooth((t-.13)/.15);
   world.style.transform='translate(-50%, -50%) scale('+sc+') scale('+spread+')';
   book.style.left=mix(340,480,opening)+'px';book.style.transform='rotateZ('+mix(-7,0,opening)+'deg)';
   cover.style.transform='rotateY('+(-180*opening)+'deg)';turn.style.zIndex=opening>.99?'6':'4';turn.style.transform='rotateY('+(-180*flip)+'deg)';
   sourceFade=smooth((t-.66)/.045);rocketInk.style.opacity=String(1-sourceFade);
   renderOps(systems,v,planDraw);renderOps(review,j,smooth((t-.095)/.18));renderOps(left,a,drawing);renderOps(right,b,smooth((t-.415)/.205));drawPageCurl(flip);
 }
 if(!sheetsSettled&&t>=.71){
   sheetsSettled=true;rocketInk.style.opacity='0';
   renderOps(systems,v,1);renderOps(review,j,1);renderOps(left,a,1);renderOps(right,b,1);drawPageCurl(1);
   const spread=1.18;world.style.transform='translate(-50%, -50%) scale('+sc+') scale('+spread+')';
   book.style.left='480px';book.style.transform='rotateZ(0deg)';cover.style.transform='rotateY(-180deg)';turn.style.transform='rotateY(-180deg)';turn.style.zIndex='6';
 }
 if(t<.66)return;
 const pos=flightPoint(launch,w,h,sc),height=pos.H,width=height*82/300;
 actor.style.width=width+'px';actor.style.height=height+'px';
 actor.style.transform='translate('+(pos.x-width/2)+'px,'+(pos.y-height/2)+'px) rotate('+pos.rotation+'deg)';
 actor.style.opacity='1';
 rocketPaint(smooth((t-.67)/.12),Math.sin(Math.PI*launch));
 // Allow the original homepage animations to start just before the rocket settles.
 if(t>=.81)resumeBackground();
 const reveal=clamp((t-.83)/.16);
 let pulse=null;
 if(!sceneGone&&t>=.83){
   rocketInk.style.opacity='0';
   const arrival=flightPoint(1,w,h,sc);
   const radiusMax=Math.max(Math.hypot(arrival.x,arrival.y),Math.hypot(w-arrival.x,arrival.y),Math.hypot(arrival.x,h-arrival.y),Math.hypot(w-arrival.x,h-arrival.y))+30;
   const radius=radiusMax*smooth(reveal);
   // Inverse mask: a transparent circular opening reveals the REAL site beneath.
   // Do not reset the mask: permanently remove the scene once the circle covers it.
   if(reveal>=1){sceneGone=true;scene.style.display='none';}
   else{
     const mask='radial-gradient(circle at '+arrival.x+'px '+arrival.y+'px, transparent '+Math.max(0,radius-14)+'px, #000 '+(radius+14)+'px)';
     if(typeof CSS!=='undefined'&&!CSS.supports('mask-image',mask)&&!CSS.supports('-webkit-mask-image',mask))scene.style.opacity=String(1-smooth(reveal));
     else{scene.style.maskImage=mask;scene.style.webkitMaskImage=mask;}
     pulse={x:arrival.x,y:arrival.y,radius,progress:reveal};
   }
 }
 drawTrail(launch,w,h,sc,pulse);
}

try{
 // Temporary overlay is removed before any homepage interaction; permanent DOM order is unchanged.
 document.body.appendChild(root);
 if(typeof getComputedStyle==='function'&&getComputedStyle(root).position!=='fixed'){finish();return;}
 document.documentElement.classList.add('engineering-notebook-playing');
 function lockChildren(){
  for(const el of document.body.children){
   if(el!==root&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)&&!el.inert){el.inert=true;changedInert.push(el);}
  }
 }
 lockChildren();
 // The intro can start before the parser has appended the rest of the body.
 if(typeof MutationObserver==='function'){bodyObserver=new MutationObserver(lockChildren);bodyObserver.observe(document.body,{childList:true});}
 document.addEventListener('keydown',keyHandler,true);window.addEventListener('pagehide',finish,{once:true});reduced.addEventListener?.('change',preferenceChanged);forced.addEventListener?.('change',preferenceChanged);
 try{sessionStorage.setItem(seenKey,'1');}catch(_){}
 setupMobile();measure();if(!mobileIntro&&viewport.w>=1400&&window.devicePixelRatio>=2){for(const c of [systems,review,left,right,rocketInk]){c.width=840;c.height=1140;}}window.addEventListener('resize',measure,{passive:true});draw(0);releasePending();root.focus({preventScroll:true});
 watchdog=setTimeout(finish,totalDur+1500);
 // Allow the first painted cover to reach the display before starting its hold.
 // This prevents a slow parser/first frame from consuming the closed-cover phase.
 function frame(now){
  if(ended)return;
  try{
   if(!firstPaint){firstPaint=true;draw(0);raf=requestAnimationFrame(frame);return;}
   if(started===null){
    started=now;clearTimeout(watchdog);watchdog=setTimeout(finish,totalDur+1500);
    if(soundEnabled)enableSound();
   }
   const t=clamp((now-started-coverHold)/dur);
   draw(t);
   if(t<1)checkMobileAudioSync(now);
   if(t<1)raf=requestAnimationFrame(frame);else finish();
  }catch(err){console.warn('Notebook intro skipped:',err);finish();}
 }
 raf=requestAnimationFrame(frame);
}catch(err){console.warn('Notebook intro skipped:',err);finish();}
})();
