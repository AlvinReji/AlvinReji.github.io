/* Original, small pixel-art interactions. No dependencies. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(hover: none)');
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const TAU=Math.PI*2;
  const theme=()=>document.documentElement.dataset.theme==='dark'
    ? ['#8199bd','#c8dcf5','#60a5fa','#233954']
    : ['#486483','#d2e2f0','#2563eb','#233954'];
  const status=m=>window.portfolioSpaceStatus?.(m);
  function canvas(w,h,className){
    const el=document.createElement('canvas');el.width=w;el.height=h;el.className=className;
    el.setAttribute('aria-hidden','true');return el;
  }
  function pixel(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
  function line(c,x0,y0,x1,y1,color){
    x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;
    for(let i=0;i<220;i++){pixel(c,x0,y0,1,1,color);if(x0===x1&&y0===y1)break;const d=e*2;if(d>=dy){e+=dy;x0+=sx;}if(d<=dx){e+=dx;y0+=sy;}}
  }
  // Telemetry follows the real scrollbar thumb. Read its accessible value,
  // without duplicating the scroll logic or touching the drag handlers.
  function mountTelemetry(){
    const rail=document.getElementById('chopstick-rocket'),thumb=rail?.querySelector('.rocket-grab-area');
    if(!rail||!thumb)return;
    const tip=document.createElement('div');tip.className='rocket-telemetry';tip.setAttribute('aria-hidden','true');
    tip.innerHTML='<div class="telemetry-title"><span class="telemetry-dot"></span> BOOSTER / SIM</div><strong class="telemetry-phase"></strong><div class="telemetry-row"><span>DESCENT</span><b class="telemetry-progress"></b></div><div class="telemetry-meter"><i></i></div><div class="telemetry-row"><span>GRID FINS</span><b>NOMINAL</b></div><div class="telemetry-row"><span>CATCH SYSTEM</span><b class="telemetry-catch"></b></div>';
    document.body.appendChild(tip);
    const phase=tip.querySelector('.telemetry-phase'),progress=tip.querySelector('.telemetry-progress'),meter=tip.querySelector('.telemetry-meter i'),catchSystem=tip.querySelector('.telemetry-catch');
    // A drag gets one short telemetry glimpse, not a persistent overlay.
    const DRAG_GLIMPSE_MS=1100;
    let hovering=false,focused=false,pressed=false,dismissed=false,frame=0,dragTimer=0;
    const wantsTip=()=>!dismissed&&(hovering||focused||pressed);
    function update(){
      frame=0;
      if(!wantsTip()){tip.classList.remove('show');return;}
      if(rail.getAttribute('aria-hidden')==='true'){tip.classList.remove('show');return;}
      const p=clamp(Number(rail.getAttribute('aria-valuenow'))||0,0,100);
      phase.textContent=p===100?'CATCH SUCCESSFUL':p>=94?'FINAL APPROACH':p>=65?'TOWER ALIGNMENT':'CONTROLLED DESCENT';
      progress.textContent=p+'%';meter.style.width=p+'%';
      catchSystem.textContent=p===100?'LATCHED':p>=75?'ARMED':'STANDBY';
      const r=thumb.getBoundingClientRect();
      tip.style.right=Math.max(10,window.innerWidth-r.left+10)+'px';
      tip.style.top=clamp(r.top+(r.height-tip.offsetHeight)/2,74,Math.max(74,window.innerHeight-tip.offsetHeight-12))+'px';
      tip.classList.add('show');
      frame=requestAnimationFrame(update);
    }
    function stop(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;tip.classList.remove('show');
    }
    function show(){if(wantsTip()&&!frame)frame=requestAnimationFrame(update);}
    function hide(){if(!wantsTip())stop();}
    thumb.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch')return;
      hovering=true;
      // Pointer capture can generate enter/leave events while dragging.
      // Do not let those events revive an already-dismissed panel.
      if(!pressed)dismissed=false;
      show();
    });
    thumb.addEventListener('pointerleave',()=>{hovering=false;hide();});
    rail.addEventListener('focus',()=>{focused=true;if(!pressed)dismissed=false;show();});
    rail.addEventListener('blur',()=>{focused=false;hide();});
    rail.addEventListener('pointerdown',()=>{
      if(!rail.classList.contains('is-dragging'))return;
      pressed=true;dismissed=false;
      clearTimeout(dragTimer);show();
      dragTimer=setTimeout(()=>{
        if(!pressed)return;
        dismissed=true;stop();
      },DRAG_GLIMPSE_MS);
    });
    function release(){
      if(!pressed)return;
      pressed=false;clearTimeout(dragTimer);dragTimer=0;
      if(touch.matches)hovering=false;
      // Stay dismissed after a long drag until a new hover or focus.
      hide();
    }
    rail.addEventListener('pointerup',release);rail.addEventListener('pointercancel',release);rail.addEventListener('lostpointercapture',release);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){hovering=focused=pressed=false;dismissed=true;clearTimeout(dragTimer);dragTimer=0;stop();}
    });
  }

  // Rare sky visitors. The pixel artwork itself is the click target.
  const home=document.getElementById('home');
  const heroState={t:0,eggAt:20+Math.random()*12,eggKind:0,eggDone:false};
  let egg,homeVisible=false;
  function eggArt(c,t,kind){
    const [ink,light,blue,deep]=theme();c.clearRect(0,0,40,30);
    if(kind===0){pixel(c,16,7,9,5,ink);pixel(c,18,6,5,2,light);pixel(c,9,12,23,6,ink);pixel(c,5,14,31,3,light);pixel(c,11,18,19,2,deep);for(let i=0;i<4;i++)pixel(c,11+i*5,16,2,1,i===Math.floor(t*6)%4?blue:ink);}
    else if(kind===1){line(c,6,18,34,12,ink);pixel(c,17,10,7,9,light);line(c,22,11,26,5,ink);pixel(c,12,4,15,2,ink);pixel(c,13,6,13,3,light);pixel(c,17,13,5,4,blue);line(c,5,17,5,21,ink);}
    else{for(let i=0;i<3;i++){let x=7+i*10,y=8+i*5;pixel(c,x-4,y+1,10,4,ink);pixel(c,x,y-1,3,8,light);pixel(c,x+1,y+2,1,2,blue);}}
  }
  if(home){
    egg=canvas(40,30,'sky-sprite easter-sprite');egg.hidden=true;
    egg.removeAttribute('aria-hidden');egg.setAttribute('role','button');egg.tabIndex=0;
    egg.setAttribute('aria-label','Investigate unidentified space object');
    home.appendChild(egg);
    const investigate=()=>{status(['UFO DISCOVERED','VOYAGER PROBE SPOTTED','SATELLITE FORMATION SPOTTED'][heroState.eggKind]);heroState.eggDone=true;egg.hidden=true;};
    egg.addEventListener('click',investigate);
    egg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();investigate();}});
  }
  function drawSky(dt){
    if(!homeVisible||!home)return;
    const h=heroState;
    h.t+=dt;
    if(!reduced.matches&&h.t>=h.eggAt&&h.t<h.eggAt+10&&!h.eggDone){
      egg.hidden=false;const q=(h.t-h.eggAt)/10;egg.style.transform='translateX('+Math.round(q*Math.min(300,window.innerWidth*.3))+'px)';eggArt(egg.getContext('2d'),h.t,h.eggKind);
    }else{egg.hidden=true;if(h.t>=h.eggAt+10){h.eggAt=h.t+35+Math.random()*50;h.eggKind=(h.eggKind+1)%3;h.eggDone=false;}}
  }

  // Each card gets its own pixel-sized animation. Cards retain their original
  // photo, content, click action, filtering and keyboard navigation.
  const sprites=[];
  const names=['sneeze-cfd','atlas','trash-compactor','heated-jacket','cubesat','flight-computer','gnc','horse-tracking','nasa-techrise','materials-research'];
  function icon(c,id,t){
    const [ink,light,blue,deep]=theme(),wave=Math.sin(t*3);c.clearRect(0,0,40,28);
    const r=(x,y,w,h,k=ink)=>pixel(c,x,y,w,h,k),l=(a,b,d,e,k=ink)=>line(c,a,b,d,e,k);
    if(id==='sneeze-cfd'){
      r(3,10,3,8);for(let i=0;i<8;i++){const q=(i/8+t*.55)%1,x=7+q*28,y=14+Math.sin(i*5+q*3)*q*10;r(x,y,2,1,i%2?blue:ink);}for(let k=0;k<3;k++)l(8,13+k,31,5+k*13,light);
    }else if(id==='atlas'){
      l(20,23,20,12);r(13,24,14,2);const a=t*2;let dx=Math.cos(a)*13,dy=Math.sin(a)*4;l(20-dx,11-dy,20+dx,11+dy,ink);for(let j=-2;j<=2;j++){let x=20+dx*j/2,y=11+dy*j/2;l(x-2,y-4,x+2,y+4,blue);}
    }else if(id==='trash-compactor'){
      r(8,3,24,2);r(8,3,2,22);r(30,3,2,22);r(8,24,24,2);r(17,5,6,4,blue);const y=10+Math.round((wave+1)*4);r(19,8,2,y-7);r(12,y,16,3,ink);r(13,21,14,3,light);
    }else if(id==='heated-jacket'){
      l(15,4,7,8);l(25,4,33,8);l(7,8,4,20);l(33,8,36,20);r(13,5,14,20,ink);r(15,7,10,16,light);for(let i=0;i<3;i++)r(17,10+i*4,6,1,Math.sin(t*4-i)>0?blue:ink);
    }else if(id==='cubesat'){
      r(15,6,10,15,ink);r(17,8,6,11,light);const w=3+Math.round((wave+1)*4);r(15-w,10,w,8,blue);r(25,10,w,8,blue);r(19,8,2,3,deep);
    }else if(id==='flight-computer'){
      r(7,4,26,20,ink);r(9,6,22,16,light);r(16,9,8,10,deep);for(let i=0;i<4;i++){l(9,8+i*4,15,11+i*2);l(25,11+i*2,30,8+i*4);r(10+i*6,20,2,1,Math.floor(t*5)%4===i?blue:ink);}
    }else if(id==='gnc'){
      const a=t*2;for(let j=0;j<26;j++){const b=j*TAU/26;r(20+Math.cos(b)*15,14+Math.sin(b)*7,1,1,ink);}r(17,11,6,6,light);l(20,14,20+Math.cos(a)*10,14+Math.sin(a)*10,blue);r(20+Math.cos(a)*15,14+Math.sin(a)*7,3,3,blue);
    }else if(id==='horse-tracking'){
      r(8,7,24,16,ink);r(10,9,20,12,light);r(19,14,3,3,blue);for(let i=1;i<4;i++){const d=(i+Math.floor(t*4))%4;for(let j=0;j<12;j++)r(20+Math.cos(j*TAU/12)*d*3,14+Math.sin(j*TAU/12)*d*2,1,1,blue);}
    }else if(id==='nasa-techrise'){
      const y=3+Math.round(wave*2);r(15,y,10,2,ink);r(12,y+2,16,9,ink);r(14,y+3,12,7,light);r(16,y+11,8,2,ink);l(18,y+13,20,y+18);l(22,y+13,20,y+18);r(17,y+18,6,5,blue);
    }else{
      for(let i=0;i<5;i++){const y=5+i*4;r(7,y,26,2,i===Math.floor(t*3)%5?blue:ink);for(let j=0;j<3;j++)r(10+j*8+(i%2)*2,y,2,2,light);}l(3,14,8,14,blue);l(32,14,37,14,blue);
    }
  }
  document.querySelectorAll('.project-card').forEach((card,i)=>{
    const target=card.querySelector('.project-image');if(!target)return;
    const el=canvas(40,28,'project-pixel-icon');target.appendChild(el);
    const sprite={card,el,id:names[i]||'materials-research',active:false,visible:false,t:0};sprites.push(sprite);
    icon(el.getContext('2d'),sprite.id,0);
    card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){sprite.active=true;start();}});
    card.addEventListener('pointerleave',()=>{sprite.active=false;});
    card.addEventListener('focusin',()=>{sprite.active=true;start();});
    card.addEventListener('focusout',e=>{if(!card.contains(e.relatedTarget))sprite.active=false;});
  });
  let raf=0,last=0;
  const needsFrame=()=>homeVisible||sprites.some(s=>s.visible&&(touch.matches||s.active));
  function start(){if(!raf&&!document.hidden&&!reduced.matches&&!(document.documentElement.classList.contains('engineering-notebook-pending')||(document.documentElement.classList.contains('engineering-notebook-playing')&&!document.documentElement.classList.contains('engineering-notebook-revealing')))&&needsFrame()){last=0;raf=requestAnimationFrame(tick);}}
  function tick(now){
    raf=0;if(document.hidden||reduced.matches||(document.documentElement.classList.contains('engineering-notebook-pending')||(document.documentElement.classList.contains('engineering-notebook-playing')&&!document.documentElement.classList.contains('engineering-notebook-revealing'))))return;
    if(!last||now-last>=70){
      const dt=last?Math.min(.15,(now-last)/1000):.07;last=now;
      drawSky(dt);
      sprites.forEach(s=>{if(s.visible&&(touch.matches||s.active)){s.t+=dt;icon(s.el.getContext('2d'),s.id,s.t);}});
    }
    if(needsFrame())raf=requestAnimationFrame(tick);
  }
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{for(const e of entries){
      if(e.target===home){homeVisible=e.isIntersecting;drawSky(0);}
      else{const s=sprites.find(s=>s.card===e.target);if(s)s.visible=e.isIntersecting;}
    }start();},{threshold:.03});
    if(home)io.observe(home);sprites.forEach(s=>io.observe(s.card));
  }else{homeVisible=!!home;sprites.forEach(s=>s.visible=true);drawSky(0);start();}
  const repaint=()=>{drawSky(0);sprites.forEach(s=>icon(s.el.getContext('2d'),s.id,s.t));start();};
  new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else start();});
  window.addEventListener('engineering-notebook-resume',start);
  reduced.addEventListener?.('change',repaint);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountTelemetry,{once:true});else mountTelemetry();
})();
