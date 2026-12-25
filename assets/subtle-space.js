/* Small theme-aware interactions; no additional permanent UI. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const dark=()=>document.documentElement.dataset.theme==='dark';
 const colors=()=>dark()?['#94b8e5','#60a5fa','#101827','#e8f2ff']:['#7595bd','#3b82f6','#f8fafc','#1e293b'];
 const dot=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
 const segment=(c,x,y,x2,y2,col)=>{c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke();};
 const makeCanvas=(w,h,cls)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.className=cls;c.setAttribute('aria-hidden','true');return c;};

 // The constellation follows the pointer only in empty section space.
 // The canvas stays behind foreground content and is never interactive.
 const starCanvas=makeCanvas(260,210,'cursor-constellation');
 const starCtx=starCanvas.getContext('2d');
 let starEvent=null,starFrame=0,starHost=null;
 const foreground='a,button,input,textarea,select,label,summary,[contenteditable],.project-card,.contact-item,.timeline-content,.experience-card,p,h1,h2,h3,h4,h5,h6,li,.section-label,.skill-tags,.project-tags,.rocket-telemetry,#navbar,#chopstick-rocket';
 const hash=(x,y)=>{let n=Math.imul(x+887,374761393)^Math.imul(y+129,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 function hideStars(){starCanvas.classList.remove('active');starEvent=null;if(starFrame)cancelAnimationFrame(starFrame);starFrame=0;}
 function drawStars(){
   starFrame=0;const e=starEvent;
   if(!e||!starCtx||reduced.matches||!fine.matches)return;
   const section=e.target?.closest?.('section');
   if(!section||!['home','about','education','experience','projects','contact'].includes(section.id)||e.target.closest(foreground)){hideStars();return;}
   const rect=section.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   if(x<0||y<0||x>rect.width||y>rect.height){hideStars();return;}
   if(starHost!==section){section.appendChild(starCanvas);starHost=section;}
   const left=clamp(x-130,0,Math.max(0,rect.width-260)),top=clamp(y-105,0,Math.max(0,rect.height-210));
   starCanvas.style.left=left+'px';starCanvas.style.top=top+'px';
   const c=starCtx,[ink,blue]=colors(),points=[];
   c.clearRect(0,0,260,210);
   // Stable, jittered layout in section coordinates; no random flicker as the cursor moves.
   for(let i=Math.floor(left/32)-1;i<=Math.ceil((left+260)/32);i++)for(let j=Math.floor(top/32)-1;j<=Math.ceil((top+210)/32);j++){
     const px=i*32+5+hash(i,j)*22,py=j*32+4+hash(i+11,j-7)*23,d=Math.hypot(px-x,py-y);
     if(d<100&&px>=left&&px<=left+260&&py>=top&&py<=top+210){
       points.push({x:px-left,y:py-top,d,a:(1-d/100)*.7+.12});
     }
   }
   points.sort((a,b)=>a.d-b.d);
   const central=points.slice(0,7);
   for(let i=1;i<central.length;i++){
     const p=central[i];let nearest=central[0],dist=Infinity;
     for(let j=0;j<i;j++){const q=central[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){dist=d;nearest=q;}}
     if(dist<68){c.globalAlpha=.25*Math.min(p.a,nearest.a);segment(c,p.x,p.y,nearest.x,nearest.y,blue);}
   }
   for(const p of points){c.globalAlpha=p.a;dot(c,p.x,p.y,p.d<35?2:1,p.d<35?2:1,ink);if(p.d<20){dot(c,p.x-2,p.y,5,1,blue);dot(c,p.x,p.y-2,1,5,blue);}}
   c.globalAlpha=1;starCanvas.classList.add('active');
 }
 document.addEventListener('pointermove',e=>{
   if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
   starEvent=e;if(!starFrame)starFrame=requestAnimationFrame(drawStars);
 },{passive:true});
 window.addEventListener('scroll',hideStars,{passive:true});
 document.documentElement.addEventListener('pointerleave',hideStars);
 window.addEventListener('blur',hideStars);
 reduced.addEventListener?.('change',hideStars);

 // Tiny eclipse inside the existing theme switch, never across the reading area.
 const toggle=document.getElementById('themeToggle');
 if(toggle){
   const eclipse=makeCanvas(32,32,'theme-eclipse');
   toggle.appendChild(eclipse);let frame=0;
   toggle.addEventListener('click',()=>{
     cancelAnimationFrame(frame);
     if(reduced.matches){toggle.classList.remove('theme-eclipsing');return;}
     const c=eclipse.getContext('2d');if(!c)return;
     const start=performance.now();toggle.classList.add('theme-eclipsing');
     const animate=now=>{
       const q=clamp((now-start)/680,0,1),[ink,blue,bg,bright]=colors();
       const sx=dark()?(-6+q*44):(38-q*44);
       c.clearRect(0,0,32,32);
       // Four tones of pixels form the solar ring and the passing moon.
       for(let y=4;y<28;y++)for(let x=4;x<28;x++){
         const d=Math.hypot(x-16,y-16),m=Math.hypot(x-sx,y-16);
         if(d<=12&&m>9.5)dot(c,x,y,1,1,d<=8?bright:d<=10?blue:ink);
         if(d<=11&&m<=9.5)dot(c,x,y,1,1,bg);
       }
       if(q<1)frame=requestAnimationFrame(animate);
       else{frame=0;toggle.classList.remove('theme-eclipsing');c.clearRect(0,0,32,32);}
     };
     frame=requestAnimationFrame(animate);
   });
 }

 // A small radio dish transmits only after the contact server acknowledges the POST.
 const form=document.querySelector('.contact-form');
 if(form&&typeof fetch==='function'){
   const message=document.createElement('div');message.className='contact-transmission-status';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
   message.hidden=true;form.appendChild(message);
   const radio=makeCanvas(48,30,'contact-radio-sprite');radio.hidden=true;
   const section=form.closest('section');if(section)section.appendChild(radio);
   let sending=false,radioFrame=0;
   function pulseRadio(){
     if(!section||reduced.matches)return;
     cancelAnimationFrame(radioFrame);const c=radio.getContext('2d');if(!c)return;
     radio.hidden=false;const t0=performance.now();
     const tick=now=>{
       const t=(now-t0)/1000,[ink,blue,,light]=colors();
       if(t>2.1){radio.hidden=true;radioFrame=0;return;}
       c.clearRect(0,0,48,30);dot(c,19,24,11,2,ink);dot(c,23,16,3,8,ink);segment(c,11,9,33,17,ink);segment(c,11,9,18,19,blue);segment(c,18,19,33,17,blue);dot(c,22,10,3,3,light);
       for(let i=0;i<3;i++){const a=(t*1.8+i/3)%1,r=4+a*18;c.globalAlpha=(1-a)*.85;
         for(let j=0;j<11;j++){const ang=-Math.PI*.78+j*.095;dot(c,23+Math.cos(ang)*r,12+Math.sin(ang)*r,1,1,blue);}}
       c.globalAlpha=1;radioFrame=requestAnimationFrame(tick);
     };radioFrame=requestAnimationFrame(tick);
   }
   form.addEventListener('submit',async e=>{
     e.preventDefault();if(sending)return;
     const submit=form.querySelector('button[type="submit"],input[type="submit"]');
     const before=submit?.textContent;
     sending=true;if(submit){submit.disabled=true;submit.textContent='Sending…';}
     message.hidden=false;message.dataset.state='pending';message.textContent='Sending message…';
     try{
       const preview=window.__PORTFOLIO_PREVIEW__===true;
       if(!preview){
         const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
         const contentType=response.headers.get('content-type')||'';
         const data=contentType.includes('application/json')?await response.json():null;
         if(!response.ok||data?.ok===false||data?.errors?.length)throw new Error('Message not acknowledged');
       }
       message.dataset.state='success';message.textContent=preview?'Preview transmission complete — no email was sent.':'Message sent. Thanks for reaching out!';
       if(!preview)form.reset();
       pulseRadio();
     }catch(error){
       message.dataset.state='error';message.textContent='Unable to confirm delivery. Your message is still here; please check your connection and try again.';
     }finally{sending=false;if(submit){submit.disabled=false;submit.textContent=before;}}
   });
 }
})();
