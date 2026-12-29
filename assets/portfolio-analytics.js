(() => {
  "use strict";
  if(window.parent!==window && new URLSearchParams(location.search).get("analytics_preview")==="1")return;
  const script=document.currentScript;
  if(!script)return;
  const backend=new URL(script.dataset.analyticsEndpoint||script.src,location.href).origin, key="portfolioAnalyticsV2", id=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
  const valid=s=>typeof s==="string"&&/^[a-f0-9-]{32,36}$/.test(s);
  const privacy=()=>navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl===true;
  function get(k){try{return localStorage.getItem(k)}catch{return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch{}}
  function remove(k){try{localStorage.removeItem(k)}catch{}}
  function post(route,data,keepalive=true){return fetch(backend+route,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(data),credentials:"omit",keepalive})}
  let enabled=false,vid,sid,pid,source,campaign,device,browser,os,screenSize,queue=[],timer=null,lastInput=0,lastTick=0,depth=0,sectionSeconds=new Map(),lastPath="",lastHash="",inflight=new Set();
  const slug=(s,n=100)=>String(s||"").replace(/[^a-zA-Z0-9._-]/g,"-").slice(0,n);
  function base(){return {mode:"automatic",vid,sid,pid,path:lastPath.slice(0,250),source,campaign,device,browser,os,screen:screenSize}}
  function enqueue(kind,detail="",extra={}){if(enabled&&!privacy())queue.push({id:id(),at:Math.floor(Date.now()/1000),kind,detail:slug(detail),...extra})}
  function flush(){if(!enabled||privacy()||!queue.length)return;const batch=queue.splice(0,30),data={...base(),events:batch};const pending=post("/collect",data).then(r=>{if(!r.ok){console.warn("[Portfolio analytics] Collector returned HTTP "+r.status);if(r.status>=500&&enabled&&pid===data.pid)queue.unshift(...batch.slice(0,30))}}).catch(()=>{console.warn("[Portfolio analytics] Could not connect to the collector.");if(enabled&&pid===data.pid&&queue.length<60)queue.unshift(...batch)});inflight.add(pending);pending.finally(()=>inflight.delete(pending));}
  function modal(){return document.querySelector("#projectModal.active[data-analytics-project]")}
  function effectivePath(){const m=modal();return m?"/projects/"+slug(m.dataset.analyticsProject):location.pathname}
  function scrollRoot(){return modal()?.querySelector(".modal-content")||document.scrollingElement||document.documentElement}
  function sections(){const m=modal();return [...(m||document).querySelectorAll("[data-analytics-section],main section[id],section[id]")].filter(e=>!e.closest("[data-analytics-private]")&&(m||!e.closest("#projectModal")))}
  function activeSection(){
    const bounds=modal()?.querySelector(".modal-content")?.getBoundingClientRect();const top=Math.max(0,bounds?.top||0),bottom=Math.min(innerHeight,bounds?.bottom||innerHeight);let best=null,area=0;
    for(const s of sections()){const r=s.getBoundingClientRect(),visible=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top));if(visible>area){area=visible;best=s}}
    return best?slug(best.dataset.analyticsSection||best.id)||"page":"page";
  }
  function scroll(){if(!enabled||privacy()||document.hidden)return;const root=scrollRoot(),max=Math.max(0,root.scrollHeight-root.clientHeight),percent=max===0?100:Math.min(100,Math.round(root.scrollTop/max*100));for(const t of [25,50,75,100])if(percent>=t&&depth<t)enqueue("scroll","",{y:t});depth=Math.max(depth,percent)}
  function recordTime(){
    if(enabled&&privacy()){stop();return;}
    if(enabled&&effectivePath()!==lastPath){route();return;}
    const now=performance.now(),delta=Math.min(5,Math.max(0,(now-lastTick)/1000));lastTick=now;
    if(!enabled||privacy()||document.hidden||Date.now()-lastInput>30000)return;
    const section=activeSection();sectionSeconds.set(section,(sectionSeconds.get(section)||0)+delta);
  }
  function drainTime(){for(const [s,n] of sectionSeconds){const i=Math.min(30,Math.floor(n));if(i>0){enqueue("engagement",s,{seconds:i});sectionSeconds.set(s,n-i)}}}
  function route(){
    if(!enabled)return;
    // Flush earlier page's events before rotating page ID. Base stores previous route for pending batches.
    drainTime();flush();pid=id();depth=0;sectionSeconds.clear();lastPath=effectivePath();lastHash=location.hash;enqueue("pageview");scroll();flush();
  }
  function start(){
    if(enabled||privacy())return;
    vid=id();sid=id();source="Direct";campaign="";
    try{let u=new URL(document.referrer);if(!["alvinreji.com","www.alvinreji.com"].includes(u.hostname)&&u.origin!==location.origin)source=slug(u.hostname,120)}catch{}
    const p=new URLSearchParams(location.search);campaign=slug(p.get("ref")||p.get("utm_campaign")||"",80);
    const ua=navigator.userAgent;device=/iPad|Tablet/i.test(ua)?"Tablet":/Mobi|Android/i.test(ua)?"Mobile":"Desktop";
    browser=/Edg/i.test(ua)?"Edge":/OPR/i.test(ua)?"Opera":/Firefox|FxiOS/i.test(ua)?"Firefox":/Chrome|CriOS/i.test(ua)?"Chrome":/Safari/i.test(ua)?"Safari":"Other";
    os=/iPad|iPhone|iPod/i.test(ua)?"iOS":/Android/i.test(ua)?"Android":/Windows/i.test(ua)?"Windows":/CrOS/i.test(ua)?"ChromeOS":/Mac/i.test(ua)?"macOS":/Linux/i.test(ua)?"Linux":"Other";
    screenSize=Math.round(screen.width/100)*100+"x"+Math.round(screen.height/100)*100;
    enabled=true;lastInput=Date.now();lastTick=performance.now();pid=id();lastPath=effectivePath();lastHash=location.hash;enqueue("pageview");scroll();flush();
    let tick=0;
    timer=setInterval(()=>{recordTime();scroll();if(++tick%5===0){drainTime();if(!document.hidden&&Date.now()-lastInput<30000){enqueue("heartbeat")}flush()}},3000);
  }
  function stop(){enabled=false;if(timer)clearInterval(timer);timer=null;queue=[];sectionSeconds.clear()}
  function eventInput(){if(!enabled)return;const now=Date.now();if(now-lastInput>30*60000){drainTime();flush();sid=id();pid=id();depth=0;sectionSeconds.clear();lastTick=performance.now();lastPath=effectivePath();enqueue("pageview");scroll();flush()}lastInput=now}
  for(const n of ["pointerdown","pointermove","keydown","scroll","wheel","touchstart"])addEventListener(n,eventInput,{passive:true,capture:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){drainTime();flush()}else{lastTick=performance.now();lastInput=Date.now()}});
  addEventListener("pagehide",()=>{drainTime();flush()});
  // Only a genuine, completed pointer press qualifies for the spatial heatmap.
  // A scroll, drag, pinch, long press or programmatic click never becomes a heatmap point.
  let press=null, completed=null;
  const gestureOptions={capture:true,passive:true};
  const excluded=el=>!(el instanceof Element)||!!el.closest("form,[data-analytics-private],input,textarea,select,[contenteditable]");
  const moved=(p,e)=>Math.hypot(e.clientX-p.x,e.clientY-p.y)>10;
  const scrolled=p=>Math.abs(p.root.scrollTop-p.top)>3||Math.abs(p.root.scrollLeft-p.left)>3;
  function cancelGesture(){press=null;completed=null}
  addEventListener("pointerdown",e=>{
    if(!e.isTrusted)return;
    cancelGesture();
    if(!enabled||privacy()||!e.isPrimary||e.button!==0||excluded(e.target))return;
    const root=scrollRoot();
    press={id:e.pointerId,x:e.clientX,y:e.clientY,root,top:root.scrollTop,left:root.scrollLeft,path:effectivePath(),at:performance.now(),type:e.pointerType};
  },gestureOptions);
  addEventListener("pointermove",e=>{
    if(press&&e.pointerId===press.id&&(moved(press,e)||scrolled(press)))cancelGesture();
  },gestureOptions);
  addEventListener("pointerup",e=>{
    if(!press||e.pointerId!==press.id)return;
    const p=press;press=null;
    if(!e.isTrusted||moved(p,e)||scrolled(p)||p.path!==effectivePath()||excluded(e.target)||(p.type!=="mouse"&&performance.now()-p.at>650)){completed=null;return;}
    completed={...p,upX:e.clientX,upY:e.clientY,upAt:performance.now()};
  },gestureOptions);
  for(const n of ["pointercancel","wheel","dragstart","contextmenu","blur","pagehide"])addEventListener(n,cancelGesture,gestureOptions);
  addEventListener("scroll",()=>{if((press&&scrolled(press))||(completed&&scrolled(completed)))cancelGesture()},gestureOptions);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelGesture()});
  addEventListener("portfolio-analytics-page",cancelGesture);
  // Position relative to a structural element as well as the whole document.
  // The trail contains only child indices and tag name, not text, URL, or form values.
  function anchoredPoint(root,target,clientX,clientY,fx,fy){
    let el=target.closest("a,button,img,h1,h2,h3,h4,p,li,[data-analytics-section],.project-card")||target;
    if(!root.contains(el)||el===root)return null;
    const bounds=el.getBoundingClientRect();
    if(bounds.width<=0||bounds.height<=0||clientX<bounds.left||clientX>bounds.right||clientY<bounds.top||clientY>bounds.bottom)return null;
    const trail=[];
    for(let n=el;n!==root;){
      const parent=n.parentElement;if(!parent||trail.length>=25)return null;
      const i=Array.prototype.indexOf.call(parent.children,n);if(i<0)return null;
      trail.unshift(i);n=parent;
    }
    const tag=el.localName;
    if(!/^[a-z][a-z0-9-]{0,29}$/.test(tag))return null;
    const detail="p1000a."+fx+"."+fy+"."+trail.join("-")+"."+tag;
    if(detail.length>100)return null;
    const quant=v=>Math.max(0,Math.min(999,Math.floor(v*1000)));
    return {detail,x:quant((clientX-bounds.left)/bounds.width),y:quant((clientY-bounds.top)/bounds.height)};
  }
  document.addEventListener("click",e=>{
    if(!enabled||privacy()||!e.isTrusted||excluded(e.target))return;
    const p=completed;completed=null;
    const pointerClick=!!p&&p.path===effectivePath()&&!scrolled(p)&&performance.now()-p.upAt<900&&Math.hypot(e.clientX-p.upX,e.clientY-p.upY)<=12;
    // Keyboard/assistive activation may count as a link action, but has no physical click position.
    const keyboardClick=e.detail===0&&!e.pointerType&&!p;
    if(!pointerClick&&!keyboardClick)return;
    const a=e.target.closest("a[href]");
    if(a){try{const u=new URL(a.href);if(a.hasAttribute("data-analytics-resume")||(/resume|résumé|cv/i.test(u.pathname)&&/\.pdf$/i.test(u.pathname)))enqueue("resume");else if(["http:","https:"].includes(u.protocol)&&u.origin!==location.origin&&!["alvinreji.com","www.alvinreji.com"].includes(u.hostname))enqueue("outbound",slug(u.hostname));}catch{}}
    if(pointerClick){
      const root=p.root,r=modal()?root.getBoundingClientRect():{left:0,top:0};
      const x=e.clientX-r.left+root.scrollLeft,y=e.clientY-r.top+root.scrollTop;
      const w=Math.max(1,root.scrollWidth),h=Math.max(1,root.scrollHeight);
      if(x>=0&&y>=0&&x<w&&y<h){
        const fx=Math.min(999,Math.floor(x/w*1000)),fy=Math.min(999,Math.floor(y/h*1000));
        const point=anchoredPoint(root,e.target,e.clientX,e.clientY,fx,fy);
        if(point)enqueue("click",point.detail,{x:point.x,y:point.y});
        else enqueue("click","p1000",{x:fx,y:fy});
      }
    }
    flush();
  },true);
  // The project modal dispatches this event after changing its state; lastPath retains previous attribution.
  addEventListener("portfolio-analytics-page",()=>{if(enabled)route()});
  function initialize(){
    if(privacy()||get("portfolioAnalyticsOptOut")==="1"||get(key+"-choice")==="no"){return;}
    start();
  }
  if(document.body)initialize();else document.addEventListener("DOMContentLoaded",initialize,{once:true});
})();
