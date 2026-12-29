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
  function base(){return {consent:true,vid,sid,pid,path:lastPath.slice(0,250),source,campaign,device,browser,os,screen:screenSize}}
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
      window.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      window.gtag("js",new Date());
      window.gtag("config",gaId,{allow_google_signals:false,allow_ad_personalization_signals:false});
      const tag=document.createElement("script");tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(gaId);document.head.append(tag);gaLoaded=true;
    }else window.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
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
    let stored;try{stored=JSON.parse(get(key+"-visitor")||"null")}catch{}
    vid=stored&&valid(stored.id)&&Date.now()-stored.created<90*86400000?stored.id:id();
    if(!stored||vid!==stored.id)set(key+"-visitor",JSON.stringify({id:vid,created:Date.now()}));
    let ss;try{ss=JSON.parse(sessionStorage.getItem(key+"-session")||"null")}catch{}
    sid=ss&&valid(ss.id)&&Date.now()-ss.last<30*60000?ss.id:id();
    source=ss?.id===sid?ss.source:"Direct";campaign=ss?.id===sid?ss.campaign:"";
    if(ss?.id!==sid){try{let u=new URL(document.referrer);if(!["alvinreji.com","www.alvinreji.com"].includes(u.hostname)&&u.origin!==location.origin)source=slug(u.hostname,120)}catch{}const p=new URLSearchParams(location.search);campaign=slug(p.get("ref")||p.get("utm_campaign")||"",80)}
    const ua=navigator.userAgent;device=/iPad|Tablet/i.test(ua)?"Tablet":/Mobi|Android/i.test(ua)?"Mobile":"Desktop";
    browser=/Edg/i.test(ua)?"Edge":/OPR/i.test(ua)?"Opera":/Firefox|FxiOS/i.test(ua)?"Firefox":/Chrome|CriOS/i.test(ua)?"Chrome":/Safari/i.test(ua)?"Safari":"Other";
    os=/iPad|iPhone|iPod/i.test(ua)?"iOS":/Android/i.test(ua)?"Android":/Windows/i.test(ua)?"Windows":/CrOS/i.test(ua)?"ChromeOS":/Mac/i.test(ua)?"macOS":/Linux/i.test(ua)?"Linux":"Other";
    screenSize=Math.round(screen.width/100)*100+"x"+Math.round(screen.height/100)*100;
    enabled=true;googleConsent(true);lastInput=Date.now();lastTick=performance.now();pid=id();lastPath=effectivePath();lastHash=location.hash;enqueue("pageview");scroll();flush();
    const saveSession=()=>{try{sessionStorage.setItem(key+"-session",JSON.stringify({id:sid,last:Date.now(),source,campaign}))}catch{}};
    saveSession();let tick=0;
    timer=setInterval(()=>{recordTime();scroll();if(++tick%5===0){drainTime();if(!document.hidden&&Date.now()-lastInput<30000){enqueue("heartbeat");saveSession()}flush()}},3000);
  }
  function stop(){enabled=false;googleConsent(false);if(timer)clearInterval(timer);timer=null;queue=[];sectionSeconds.clear();try{sessionStorage.removeItem(key+"-session")}catch{}}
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
  function ui(){
    const footerButton=document.getElementById("portfolioAnalyticsPreferences");
    if(privacy()){googleConsent(false);if(footerButton){footerButton.textContent="Analytics disabled by browser";footerButton.disabled=true}return;}
    const box=document.createElement("div");box.dataset.analyticsPrivate="";box.setAttribute("aria-label","Analytics preferences");
    box.style.cssText="position:fixed;bottom:12px;right:12px;z-index:2147483640;font:14px/1.4 system-ui,sans-serif;color:#e8eef8;max-width:min(340px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;";
    const panel=document.createElement("div");panel.style.cssText="background:#142031;border:1px solid #33445b;border-radius:12px;padding:14px;box-shadow:0 8px 35px #0005;";
    const toggle=document.createElement("button");toggle.type="button";toggle.textContent="Analytics preferences";toggle.style.cssText="background:#142031;color:#e8eef8;border:1px solid #33445b;border-radius:8px;padding:7px 10px;cursor:pointer;font:12px system-ui;float:right;";
    function btn(t,fn){const b=document.createElement("button");b.type="button";b.textContent=t;b.style.cssText="background:#22344a;color:#e8eef8;border:1px solid #52667d;border-radius:6px;padding:8px;margin:4px 5px 0 0;cursor:pointer;font:inherit";b.onclick=fn;return b}
    function show(){panel.replaceChildren();const h=document.createElement("strong");h.textContent="Portfolio analytics";const p=document.createElement("p");p.textContent="Optional analytics measures navigation, active section time, clicks, and approximate network location using a random browser ID. Allowing analytics also enables Google Analytics. No typed text (except details you choose to share), exact address or raw IP is stored by the private analytics app.";p.style.margin="8px 0";panel.append(h,p);const privacyLink=document.createElement("a");privacyLink.href="privacy.html";privacyLink.textContent="Privacy and data use";privacyLink.style.color="#a6d7ff";panel.append(privacyLink,document.createElement("br"));
      const close=()=>{panel.hidden=true;toggle.hidden=!!footerButton};
      panel.append(btn("Allow analytics",()=>{set(key+"-choice","yes");start();close()}),btn("Decline",()=>{set(key+"-choice","no");stop();close()}));
      if(enabled){const f=document.createElement("form");const note=document.createElement("p");note.textContent="Optional: share your name and company with Alvin and link it to this visit.";const n=document.createElement("input"),c=document.createElement("input");n.placeholder="Name (optional)";n.setAttribute("aria-label","Name");c.placeholder="Company (optional)";c.setAttribute("aria-label","Company");for(const i of [n,c]){i.maxLength=100;i.style.cssText="display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:6px;background:#0b1019;color:white;border:1px solid #52667d;border-radius:5px"}const msg=document.createElement("div");msg.setAttribute("role","status");const submit=document.createElement("button");submit.textContent="Share details";submit.type="submit";f.append(note,n,c,submit,msg);f.onsubmit=async(e)=>{e.preventDefault();try{const r=await post("/contact",{consent:true,vid,sid,name:n.value,company:c.value});msg.textContent=r.ok?"Details shared.":"Could not share details.";if(r.ok){n.value="";c.value=""}}catch{msg.textContent="Could not share details."}};panel.append(f,btn("Delete my portfolio analytics and opt out",async()=>{const v=vid;enabled=false;googleConsent(false);queue=[];try{await Promise.allSettled([...inflight]);const r=await post("/forget",{vid:v});if(!r.ok)throw Error();set(key+"-choice","no");stop();remove(key+"-visitor");close()}catch{enabled=true;googleConsent(true);alert("Deletion could not be confirmed. Please try again.")}}));}
      if(!enabled&&get(key+"-visitor"))panel.append(btn("Delete previous analytics",async()=>{try{const old=JSON.parse(get(key+"-visitor"));const r=await post("/forget",{vid:old.id});if(!r.ok)throw Error();remove(key+"-visitor");set(key+"-choice","no");close()}catch{alert("Deletion could not be confirmed.")}}));panel.append(btn("Close",close));panel.hidden=false;toggle.hidden=true;}
    toggle.onclick=show;if(footerButton)footerButton.onclick=show;toggle.hidden=!!footerButton;box.append(panel,toggle);document.body.append(box);panel.hidden=true;
    if(get("portfolioAnalyticsOptOut")==="1"&&!get(key+"-choice"))set(key+"-choice","no");if(get(key+"-choice")==="yes")start();else if(get(key+"-choice")!=="no")show();
  }
  if(document.body)ui();else document.addEventListener("DOMContentLoaded",ui,{once:true});
})();
