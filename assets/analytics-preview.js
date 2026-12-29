/* Read-only, aggregate heatmap preview; no data collection. */
(() => {
  "use strict";
  const q = new URLSearchParams(location.search);
  if (window.parent === window || q.get("analytics_preview") !== "1") return;
  const dashboard = "https://analytics.alvinreji.com";
  const project = q.get("project") || "";
  if (project && /^[a-z0-9-]+$/.test(project)) {
    if (typeof projectData !== "undefined" && Object.hasOwn(projectData, project)) {
      openProjectModal(project);
    }
  }
  const modal = document.querySelector("#projectModal.active[data-analytics-project]");
  const path = modal ? "/projects/" + modal.dataset.analyticsProject : "/";
  const root = modal?.querySelector(".modal-content") || document.scrollingElement;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");
  canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483646;width:100vw;height:100vh";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let bins = [], opacity = .65, pending = false;
  function draw() {
    pending = false;
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    if (!root || !bins.length || !opacity) return;
    const r = modal ? root.getBoundingClientRect() : {left:0,top:0,right:w,bottom:h};
    // A point's radius is fixed in screen CSS pixels, rather than a fraction of
    // the entire document's height. Legacy bins remain honest uncertainty areas.
    const peak = bins.reduce((m,b)=>b.precision===1000?Math.max(m,b.count):m,1);
    ctx.save();
    ctx.beginPath();ctx.rect(r.left,r.top,r.right-r.left,r.bottom-r.top);ctx.clip();
    for (const b of bins) {
      const bw=root.scrollWidth/b.precision,bh=root.scrollHeight/b.precision;
      const x=r.left+(b.x+.5)*bw-root.scrollLeft,y=r.top+(b.y+.5)*bh-root.scrollTop;
      if(b.precision===20){
        const left=x-bw/2,top=y-bh/2;
        if(left+bw<0||left>w||top+bh<0||top>h)continue;
        ctx.fillStyle="rgba(150,166,194,"+(opacity*.12)+")";ctx.fillRect(left,top,bw,bh);
        ctx.strokeStyle="rgba(190,205,230,"+(opacity*.65)+")";ctx.lineWidth=1;
        ctx.setLineDash([5,4]);ctx.strokeRect(left+.5,top+.5,Math.max(0,bw-1),Math.max(0,bh-1));ctx.setLineDash([]);
        continue;
      }
      const intensity=Math.sqrt(b.count/peak),radius=18+Math.min(12,Math.log2(b.count)*2);
      if(x+radius<0||x-radius>w||y+radius<0||y-radius>h)continue;
      const g=ctx.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,"rgba(255,48,38,"+(opacity*(.55+.45*intensity))+")");
      g.addColorStop(.28,"rgba(255,151,24,"+(opacity*.70)+")");
      g.addColorStop(.58,"rgba(255,226,65,"+(opacity*.44)+")");
      g.addColorStop(1,"rgba(255,226,65,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,"+(opacity*.9)+")";ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
  addEventListener("message", e => {
    if (e.origin !== dashboard || e.source !== window.parent) return;
    const d = e.data;
    if (d?.type !== "portfolio-heatmap" || d.path !== path || !Array.isArray(d.bins)) return;
    bins = d.bins.map(b=>({...b,precision:b.precision===1000?1000:20})).filter(b=>Number.isInteger(b.x)&&b.x>=0&&b.x<b.precision&&Number.isInteger(b.y)&&b.y>=0&&b.y<b.precision&&Number.isFinite(b.count)&&b.count>0);
    opacity = Number.isFinite(d.opacity)?Math.max(0,Math.min(1,d.opacity)):.65;
    schedule();
  });
  addEventListener("scroll",schedule,{capture:true,passive:true});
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
  window.parent.postMessage({type:"portfolio-heatmap-ready",path,version:2},dashboard);
  schedule();
})();
