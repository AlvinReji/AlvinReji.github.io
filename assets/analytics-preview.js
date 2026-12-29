/* Read-only, aggregate heatmap preview; no data collection. */
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  if (window.parent === window || q.get("analytics_preview") !== "1") return;
  const dashboard = "https://analytics.alvinreji.com";
  const project = q.get("project") || "";
  if (project && /^[a-z0-9-]+$/.test(project)) {
    if (typeof projectData !== "undefined" && Object.hasOwn(projectData, project)) {
      try { openProjectModal(project); } catch (error) { console.warn("[Heatmap preview] Project content could not fully initialize.",error); }
    }
  }
  const modal = document.querySelector("#projectModal.active[data-analytics-project]");
  const path = modal ? "/projects/" + modal.dataset.analyticsProject : "/";
  const root = modal?.querySelector(".modal-content") || document.scrollingElement;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");
  canvas.style.cssText = "position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important;width:100vw!important;height:100vh!important;display:block!important;visibility:visible!important;opacity:1!important";
  document.documentElement.append(canvas);
  const ctx = canvas.getContext("2d");
  let bins = [], opacity = .65, pending = false, revision = 0, lastReport = "";
  let focus = null, radiusSetting=32;
  const pointKey=b=>[b.precision,b.x,b.y,b.anchor||"",b.ax??"",b.ay??""].join(":");
  function anchorElement(b){
    if(!b.anchor||!/^\d+(?:-\d+)*$/.test(b.anchor)||!Number.isInteger(b.ax)||!Number.isInteger(b.ay)||b.ax<0||b.ax>999||b.ay<0||b.ay>999)return null;
    let el=root;
    for(const i of b.anchor.split("-")){el=el?.children[Number(i)];if(!el)return null;}
    return el.localName===b.tag&&el.getClientRects().length?el:null;
  }
  function position(b,r){
    const el=anchorElement(b);
    if(el){
      const t=el.getBoundingClientRect();
      if(t.width>0&&t.height>0)return {x:t.left+(b.ax+.5)/1000*t.width,y:t.top+(b.ay+.5)/1000*t.height};
    }
    return {x:r.left+(b.x+.5)*root.scrollWidth/b.precision-root.scrollLeft,y:r.top+(b.y+.5)*root.scrollHeight/b.precision-root.scrollTop};
  }
  function report(visible,total){
    const fingerprint=[revision,visible,total,opacity].join("|");
    if(fingerprint===lastReport)return;
    lastReport=fingerprint;
    window.parent.postMessage({type:"portfolio-heatmap-rendered",path,revision,visible,total,opacity},dashboard);
  }
  function locate(point){
    if(!root||!point||![20,1000].includes(point.precision)||!Number.isInteger(point.x)||!Number.isInteger(point.y)||point.x<0||point.y<0||point.x>=point.precision||point.y>=point.precision)return;
    const p=bins.find(b=>pointKey(b)===pointKey(point));
    if(!p)return;
    focus=p;
    root.style.scrollBehavior="auto";
    const r=modal?root.getBoundingClientRect():{left:0,top:0};
    const pos=position(p,r);
    root.scrollTop=Math.max(0,Math.min(root.scrollHeight-root.clientHeight,pos.y-r.top+root.scrollTop-root.clientHeight*.5));
    root.scrollLeft=Math.max(0,Math.min(root.scrollWidth-root.clientWidth,pos.x-r.left+root.scrollLeft-root.clientWidth*.5));
    schedule();
  }
  function draw() {
    pending = false;
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    const total=bins.reduce((sum,b)=>sum+b.count,0);
    if (!root || !bins.length || !opacity){report(0,total);return;}
    const r = modal ? root.getBoundingClientRect() : {left:0,top:0,right:w,bottom:h};
    // A point's radius is fixed in screen CSS pixels, rather than a fraction of
    // the entire document's height. Legacy bins remain honest uncertainty areas.
    const clipLeft=Math.max(0,r.left),clipTop=Math.max(0,r.top),clipRight=Math.min(w,r.right),clipBottom=Math.min(h,r.bottom);
    let visible=0;
    const peak = bins.reduce((m,b)=>b.precision===1000?Math.max(m,b.count):m,1);
    ctx.save();
    ctx.beginPath();ctx.rect(r.left,r.top,r.right-r.left,r.bottom-r.top);ctx.clip();
    for (const b of bins) {
      const bw=root.scrollWidth/b.precision,bh=root.scrollHeight/b.precision;
      const {x,y}=position(b,r);
      if(b.precision===20){
        const left=x-bw/2,top=y-bh/2;
        if(left+bw<=clipLeft||left>=clipRight||top+bh<=clipTop||top>=clipBottom)continue;
        visible+=b.count;
        ctx.fillStyle="rgba(150,166,194,"+(opacity*.12)+")";ctx.fillRect(left,top,bw,bh);
        ctx.strokeStyle="rgba(190,205,230,"+(opacity*.65)+")";ctx.lineWidth=1;
        ctx.setLineDash([5,4]);ctx.strokeRect(left+.5,top+.5,Math.max(0,bw-1),Math.max(0,bh-1));ctx.setLineDash([]);
        continue;
      }
      const intensity=Math.sqrt(b.count/peak),radius=radiusSetting+Math.min(18,Math.log2(b.count)*3);
      if(x+radius<=clipLeft||x-radius>=clipRight||y+radius<=clipTop||y-radius>=clipBottom)continue;
      visible+=b.count;
      const g=ctx.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,"rgba(255,48,38,"+(opacity*(.55+.45*intensity))+")");
      g.addColorStop(.28,"rgba(255,151,24,"+(opacity*.70)+")");
      g.addColorStop(.58,"rgba(255,226,65,"+(opacity*.44)+")");
      g.addColorStop(1,"rgba(255,226,65,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle="rgba(18,20,25,"+opacity+")";ctx.fill();
      ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,"+opacity+")";ctx.fill();
      if(focus&&pointKey(focus)===pointKey(b)){
        ctx.beginPath();ctx.arc(x,y,radius+4,0,Math.PI*2);ctx.strokeStyle="rgba(17,20,25,"+opacity+")";ctx.lineWidth=4;ctx.stroke();
        ctx.strokeStyle="rgba(255,255,255,"+opacity+")";ctx.lineWidth=2;ctx.stroke();
      }
    }
    ctx.restore();report(visible,total);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
  addEventListener("message", e => {
    if (e.origin !== dashboard || e.source !== window.parent) return;
    const d = e.data;
    if(d?.type==="portfolio-heatmap-ping"){window.parent.postMessage({type:"portfolio-heatmap-ready",path,version:4},dashboard);return;}
    if(d?.path!==path)return;
    if(d.type==="portfolio-heatmap-jump"){locate(d.point);return;}
    if (d.type !== "portfolio-heatmap" || !Array.isArray(d.bins)) return;
    bins = d.bins.map(b=>({...b,precision:b.precision===1000?1000:20})).filter(b=>Number.isInteger(b.x)&&b.x>=0&&b.x<b.precision&&Number.isInteger(b.y)&&b.y>=0&&b.y<b.precision&&Number.isFinite(b.count)&&b.count>0);
    revision=Number.isInteger(d.revision)?d.revision:0;
    opacity = Number.isFinite(d.opacity)?Math.max(0,Math.min(1,d.opacity)):.65;
    radiusSetting=Number.isFinite(d.radius)?Math.max(12,Math.min(70,d.radius)):32;
    if(focus&&!bins.some(b=>pointKey(b)===pointKey(focus)))focus=null;
    if(d.jump&&bins.length){focus=null;locate(d.jump);}
    schedule();
  });
  addEventListener("scroll",schedule,{capture:true,passive:true});
  root?.addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule);
  addEventListener("load",schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(root);
  if ("ResizeObserver" in window && modal) new ResizeObserver(schedule).observe(modal.querySelector("#modalBody"));
  if ("ResizeObserver" in window && !modal) new ResizeObserver(schedule).observe(document.body);
  // Keep the selected route stable and allow scrolling without activating site actions.
  addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation()},true);
  addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation()},true);
  addEventListener("keydown",e=>{if(["Escape","Enter"," "].includes(e.key) && (e.key==="Escape" || e.target.closest?.("a,button,input"))){e.preventDefault();e.stopImmediatePropagation()}},true);
  window.parent.postMessage({type:"portfolio-heatmap-ready",path,version:4},dashboard);
  schedule();
})();
