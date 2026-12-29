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
    const bw = root.scrollWidth/20, bh = root.scrollHeight/20;
    const peak = Math.max(1,...bins.map(b=>b.count));
    ctx.save();
    ctx.beginPath();ctx.rect(r.left,r.top,r.right-r.left,r.bottom-r.top);ctx.clip();
    for (const b of bins) {
      const x = r.left + b.x*bw-root.scrollLeft;
      const y = r.top + b.y*bh-root.scrollTop;
      if (x+bw<0 || x>w || y+bh<0 || y>h) continue;
      const intensity = Math.sqrt(b.count/peak);
      const hue = Math.round(200*(1-intensity));
      // Paint the recorded bin, not a falsely precise mouse coordinate.
      ctx.fillStyle = "hsla("+hue+",95%,55%,"+(opacity*(.25+.75*intensity))+")";
      ctx.fillRect(x,y,bw,bh);
      ctx.strokeStyle = "rgba(255,255,255,"+(opacity*.45)+")";
      ctx.lineWidth = 1;ctx.strokeRect(x+.5,y+.5,Math.max(0,bw-1),Math.max(0,bh-1));
    }
    ctx.restore();
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
  addEventListener("message", e => {
    if (e.origin !== dashboard || e.source !== window.parent) return;
    const d = e.data;
    if (d?.type !== "portfolio-heatmap" || d.path !== path || !Array.isArray(d.bins)) return;
    bins = d.bins.slice(0,400).filter(b=>Number.isInteger(b.x)&&b.x>=0&&b.x<20&&Number.isInteger(b.y)&&b.y>=0&&b.y<20&&Number.isFinite(b.count)&&b.count>0);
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
  window.parent.postMessage({type:"portfolio-heatmap-ready",path},dashboard);
  schedule();
})();
