(() => {
  "use strict";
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
  function flush(){if(!enabled||privacy()||!queue.length)return;const batch=queue.splice(0,30),data={...base(),events:batch};const pending=post("/collect",data).then(r=>{if(!r.ok&&r.status>=500&&enabled&&pid===data.pid)queue.unshift(...batch.slice(0,30))}).catch(()=>{if(enabled&&pid===data.pid&&queue.length<60)queue.unshift(...batch)});inflight.add(pending);pending.finally(()=>inflight.delete(pending));}
  function modal(){return document.querySelector("#projectModal.active[data-analytics-project]")}
  function effectivePath(){const m=modal();return m?"/projects/"+slug(m.dataset.analyticsProject):location.pathname}
  function scrollRoot(){return modal()?.querySelector(".modal-content")||document.scrollingElement||document.documentElement}
  function sections(){const m=modal();return [...(m||document).querySelectorAll("[data-analytics-section],main section[id],section[id]")].filter(e=>!e.closest("[data-analytics-private]")&&(m||!e.closest("#projectModal")))}
  const gaId=script.dataset.googleAnalyticsId;
  let gaLoaded=false;
  function googleConsent(allow){
    if(!gaId)return;
    window["ga-disable-"+gaId]=!allow;
    if(!allow){
      if(gaLoaded&&typeof window.gtag==="function")window.gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      return;
    }
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
    if(!gaLoaded){
      window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      window.gtag("js",new Date());
      window.gtag("config",gaId,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
      const tag=document.createElement("script");tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(gaId);document.head.append(tag);gaLoaded=true;
    }else window.gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  }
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
    enabled=true;googleConsent(true);lastInput=Date.now();lastTick=performance.now();pid=id();lastPath=effectivePath();lastHash=location.hash;enqueue("pageview");scroll();flush();
    let tick=0;
    timer=setInterval(()=>{recordTime();scroll();if(++tick%5===0){drainTime();if(!document.hidden&&Date.now()-lastInput<30000){enqueue("heartbeat")}flush()}},3000);
  }
  function stop(){enabled=false;googleConsent(false);if(timer)clearInterval(timer);timer=null;queue=[];sectionSeconds.clear()}
  function eventInput(){if(!enabled)return;const now=Date.now();if(now-lastInput>30*60000){drainTime();flush();sid=id();pid=id();depth=0;sectionSeconds.clear();lastTick=performance.now();lastPath=effectivePath();enqueue("pageview");scroll();flush()}lastInput=now}
  for(const n of ["pointerdown","pointermove","keydown","scroll","wheel","touchstart"])addEventListener(n,eventInput,{passive:true,capture:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){drainTime();flush()}else{lastTick=performance.now();lastInput=Date.now()}});
  addEventListener("pagehide",()=>{drainTime();flush()});
  document.addEventListener("click",e=>{
    if(!enabled||privacy()||!(e.target instanceof Element)||e.target.closest("form,[data-analytics-private],input,textarea,select,[contenteditable]"))return;
    const a=e.target.closest("a[href]");
    if(a){try{const u=new URL(a.href);if(a.hasAttribute("data-analytics-resume")||(/resume|résumé|cv/i.test(u.pathname)&&/\.pdf$/i.test(u.pathname)))enqueue("resume");else if(["http:","https:"].includes(u.protocol)&&u.origin!==location.origin&&!["alvinreji.com","www.alvinreji.com"].includes(u.hostname))enqueue("outbound",slug(u.hostname));}catch{}}
    const root=scrollRoot(),r=modal()?root.getBoundingClientRect():{left:0,top:0};const w=Math.max(1,root.scrollWidth),h=Math.max(1,root.scrollHeight);
    enqueue("click","",{x:Math.max(0,Math.min(19,Math.floor((e.clientX-r.left+root.scrollLeft)/w*20))),y:Math.max(0,Math.min(19,Math.floor((e.clientY-r.top+root.scrollTop)/h*20)))});flush();
  },true);
  // The project modal dispatches this event after changing its state; lastPath retains previous attribution.
  addEventListener("portfolio-analytics-page",()=>{if(enabled)route()});
  function initialize(){
    if(privacy()||get("portfolioAnalyticsOptOut")==="1"||get(key+"-choice")==="no"){googleConsent(false);return;}
    start();
  }
  if(document.body)initialize();else document.addEventListener("DOMContentLoaded",initialize,{once:true});
})();
