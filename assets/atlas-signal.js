// ATLAS interactive direction-finding concept, embedded only in the ATLAS project.
// Shadow DOM isolates the approved simulator's layout and IDs from the portfolio.
(function(){
'use strict';
const css="\n:host{color-scheme:light;--bg:#f0f4f9;--card:#fff;--surface:#f6f8fc;--ink:#17263a;--muted:#64748b;--line:#dce4ef;--accent:#2563eb;--shadow:0 18px 54px rgba(29,52,86,.1);--font:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}\n:host([data-theme=dark]){color-scheme:dark;--bg:#0c1422;--card:#121e30;--surface:#18253a;--ink:#e8eff9;--muted:#9daec5;--line:#2c3a50;--accent:#76a8ff;--shadow:0 18px 54px rgba(0,0,0,.22)}\n*{box-sizing:border-box}:host{display:block;container-type:inline-size;min-width:0;font:15px/1.5 var(--font);color:var(--ink)}button,input{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,canvas:focus-visible{outline:2px solid var(--accent);outline-offset:4px}\n.shell{max-width:1180px;margin:auto;padding:42px 24px 36px}.top{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;margin-bottom:24px}.eyebrow{font:700 11px/1.4 ui-monospace,Consolas,monospace;color:var(--accent);letter-spacing:.12em;text-transform:uppercase;margin:0 0 9px}h3.atlas-title{font-size:clamp(24px,3.5vw,32px);line-height:1.1;letter-spacing:-.045em;margin:0 0 10px;font-weight:720}p{margin:0}.intro{color:var(--muted);max-width:660px}.theme{flex:none;width:43px;height:43px;border-radius:50%;border:1px solid var(--line);color:var(--ink);background:var(--card);display:grid;place-items:center;font-size:21px}.workspace{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(282px,1fr);border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:var(--shadow);overflow:hidden}.map-area{min-width:0;padding:16px 16px 13px;background:var(--card);border-right:1px solid var(--line)}.map-head{display:flex;align-items:center;justify-content:space-between;padding:1px 3px 13px;gap:10px}.map-head strong{font-size:14px}.map-head span{font-size:11px;color:var(--muted);font-family:ui-monospace,Consolas,monospace;letter-spacing:.03em}.mapframe{position:relative;border-radius:12px;overflow:hidden;background:#0c172a;box-shadow:inset 0 0 0 1px #283b54}canvas{display:block;width:100%;aspect-ratio:720/455;touch-action:pan-y;cursor:crosshair}.maplabel{position:absolute;top:10px;left:12px;color:#9bb4cf;letter-spacing:.08em;font:10px/1.4 ui-monospace,Consolas,monospace;pointer-events:none}.maplegend{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin:11px 3px 0;font-size:12px;color:var(--muted)}.legend-dot{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:middle}.legend-dot.a{background:#60a5fa}.legend-dot.b{background:#2dd4bf}.legend-dot.estimate{background:#fbbf24}.map-note{margin:10px 3px 0;font-size:12px;color:var(--muted)}.console{padding:20px;min-width:0}.console-title{font-size:15px;font-weight:700;margin:0 0 5px}.console-help{font-size:13px;color:var(--muted);margin-bottom:15px}.station{padding:13px;border:1px solid var(--line);border-radius:12px;margin-bottom:11px;background:var(--surface);position:relative;transition:border-color .2s}.station.active{border-color:var(--station)}.station[data-station=a]{--station:#3b82f6}.station[data-station=b]{--station:#159d91}:host([data-theme=dark]) .station[data-station=b]{--station:#2dd4bf}.station-top{display:flex;align-items:center;justify-content:space-between;gap:9px}.station-select{display:flex;align-items:center;gap:8px;border:0;background:none;color:var(--ink);padding:3px 0;font-weight:650;text-align:left}.station-letter{display:grid;place-items:center;width:27px;height:27px;background:var(--station);color:white;border-radius:6px;font:700 13px ui-monospace,Consolas,monospace}.bearing{font:700 22px/1 ui-monospace,Consolas,monospace;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:var(--ink)}.slider-row{display:flex;gap:6px;align-items:center;margin:13px 0 6px}.slider-row button{width:31px;height:31px;border:1px solid var(--line);border-radius:7px;background:var(--card);color:var(--ink);flex:none;font-size:17px}.slider-row input{width:100%;min-width:0;accent-color:var(--station);height:30px;cursor:pointer}.slider-meta{display:flex;justify-content:space-between;color:var(--muted);font-size:10px;margin:0 35px 10px;text-transform:uppercase;letter-spacing:.04em}.strength-line{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11px;font-weight:650;color:var(--muted)}.strength-value{font:700 12px ui-monospace,Consolas,monospace;color:var(--ink)}.bars{display:flex;gap:3px;margin:6px 0 8px;height:9px}.bars i{flex:1;border-radius:2px;background:var(--line)}.bars i.on{background:var(--station)}.hint{font-size:12px;color:var(--muted);min-height:18px}.station.aligned .hint{color:#0c9274;font-weight:650}:host([data-theme=dark]) .station.aligned .hint{color:#60d9b9}.result{border-top:1px solid var(--line);padding-top:14px;margin-top:14px}.result-line{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;gap:8px}.result-line span{font-size:12px;color:var(--muted)}.result-line strong{font-size:12px;color:var(--ink);text-align:right}.actions{display:flex;gap:8px}.confirm{flex:1;border:0;border-radius:9px;min-height:43px;background:#2563eb;color:white;font-weight:650;box-shadow:0 4px 10px rgba(37,99,235,.18)}.confirm:disabled{background:var(--line);color:var(--muted);box-shadow:none;cursor:not-allowed}.reset{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;min-width:44px;padding:6px 12px;font-size:13px}.feedback{font-size:12px;color:var(--muted);margin-top:9px;min-height:18px}.feedback.success{color:#0d9274;font-weight:650}:host([data-theme=dark]) .feedback.success{color:#60d9b9}.footer{display:flex;gap:16px;justify-content:space-between;color:var(--muted);font-size:12px;padding:15px 2px}.footer strong{color:var(--ink)}\n@container(max-width:700px){.shell{padding:26px 15px}.workspace{grid-template-columns:1fr}.map-area{border-right:0;border-bottom:1px solid var(--line);padding:12px}.console{padding:16px}.top{margin-bottom:18px}.footer{flex-direction:column;gap:4px}}\n@container(max-width:460px){.shell{padding:20px 12px}.maplegend{gap:8px;font-size:11px}.map-note{font-size:11px}.maplabel{font-size:8px;top:8px;left:8px}.station{padding:12px}.slider-row button{width:38px;height:38px}.slider-row input{height:38px}.theme{width:39px;height:39px}.map-head span{font-size:9px}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n\n:host([data-theme=light]) .maplabel{color:#49637d}.map-head span{color:var(--ink);font-weight:650}:host([data-theme=light]) .mapframe{background:#e8eff8;box-shadow:inset 0 0 0 1px #b5c7d9}.rf-legend{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:9px 3px 0;font:11px/1.4 ui-monospace,Consolas,monospace;color:var(--muted)}.rf-legend>span{display:flex;align-items:center;gap:5px}.rf-legend i{height:7px;width:15px;border-radius:2px;display:inline-block}.rf-legend .weak{background:#8094b5}.rf-legend .rising{background:#e6a449}.rf-legend .strong{background:#43b997}.peak-readout{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 3px 0}.peak-readout>div{min-width:0;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--surface)}.peak-readout small{display:block;font:650 10px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.035em;color:var(--muted)}.peak-readout strong{display:block;font:650 12px/1.5 ui-monospace,Consolas,monospace;color:var(--ink);margin-top:2px}.peak-readout strong.found{color:#0b876c}:host([data-theme=dark]) .peak-readout strong.found{color:#67e0bd}.station[data-level=rising] .bars i.on{background:#d8993a}.station[data-level=strong] .bars i.on{background:#22a67e}.station[data-level=strong] .strength-value{color:#0a8c6c}:host([data-theme=dark]) .station[data-level=strong] .strength-value{color:#67e0bd}\n@container(max-width:460px){.rf-legend{gap:8px;font-size:10px}.peak-readout>div{padding:6px 8px}.peak-readout strong{font-size:11px}}\n\n.shell{max-width:none;padding:0;margin:0}\n.top{margin-bottom:16px}.eyebrow{margin-bottom:6px}\n.workspace{box-shadow:none}\n.console-title{line-height:1.35}\n.footer{padding:10px 2px 0}\n@container(max-width:700px){.shell{padding:0}.workspace{grid-template-columns:minmax(0,1fr)}}\n@container(max-width:460px){.shell{padding:0}.map-area{padding:9px}.console{padding:12px}.peak-readout{gap:5px}.peak-readout>div{overflow-wrap:anywhere}.peak-readout small{letter-spacing:0;font-size:9px}.maplegend{gap:6px}.map-note{line-height:1.45}}\n";
const markup="<div class=\"shell\">\n<header class=\"top\">\n<div><p class=\"eyebrow\">ATLAS \u00b7 Direction finding</p><h3 class=\"atlas-title\">Find the signal.</h3><p class=\"intro\">Rotate two directional antennas to locate a hidden radio transmitter. Follow the signal strength, then confirm where the two bearings intersect.</p></div>\n\n</header>\n<div class=\"workspace\">\n<section class=\"map-area\" aria-labelledby=\"map-title\">\n<div class=\"map-head\"><strong id=\"map-title\">Search area</strong><span id=\"active-station\">AIMING STATION A</span></div>\n<div class=\"mapframe\" id=\"mapframe\"><canvas id=\"map\" width=\"720\" height=\"455\" aria-label=\"Search map showing two antenna stations and their bearing estimates. Use the bearing sliders or click the map to aim the selected station.\"></canvas><div class=\"maplabel\">NORTH UP \u00b7 LOCAL GRID</div></div>\n<div class=\"maplegend\"><span><i class=\"legend-dot a\"></i>Station A</span><span><i class=\"legend-dot b\"></i>Station B</span><span><i class=\"legend-dot estimate\"></i>Estimated source</span></div>\n<div class=\"rf-legend\" aria-label=\"Signal colors\"><span><i class=\"weak\"></i>Weak</span><span><i class=\"rising\"></i>Getting warmer</span><span><i class=\"strong\"></i>Strong</span></div>\n<div class=\"peak-readout\"><div><small><i class=\"legend-dot a\"></i>STATION A \u00b7 BEST READING</small><strong id=\"peak-a\">No strong signal yet</strong></div><div><small><i class=\"legend-dot b\"></i>STATION B \u00b7 BEST READING</small><strong id=\"peak-b\">No strong signal yet</strong></div></div>\n<p class=\"map-note\">Select either antenna on the map, then click a direction to aim it. Each slider also controls its own station.</p>\n</section>\n<section class=\"console\" aria-labelledby=\"console-title\">\n<h4 class=\"console-title\" id=\"console-title\">Antenna control</h4><p class=\"console-help\">Aim for a strong signal at both stations.</p>\n<div class=\"station active\" data-station=\"a\">\n<div class=\"station-top\"><button type=\"button\" class=\"station-select\" data-select=\"a\" aria-pressed=\"true\"><span class=\"station-letter\">A</span> Station A</button><output class=\"bearing\" id=\"bearing-a\" for=\"slider-a\">000\u00b0</output></div>\n<div class=\"slider-row\"><button type=\"button\" data-step=\"-1\" data-id=\"a\" aria-label=\"Rotate station A left\">\u2212</button><input type=\"range\" min=\"-80\" max=\"80\" step=\"1\" id=\"slider-a\" aria-label=\"Station A bearing\"><button type=\"button\" data-step=\"1\" data-id=\"a\" aria-label=\"Rotate station A right\">+</button></div>\n<div class=\"slider-meta\"><span>West</span><span>North</span><span>East</span></div>\n<div class=\"strength-line\"><span>RELATIVE SIGNAL</span><strong class=\"strength-value\" id=\"signal-a\">0%</strong></div><div class=\"bars\" id=\"bars-a\" aria-hidden=\"true\"></div><p class=\"hint\" id=\"hint-a\"></p>\n</div>\n<div class=\"station\" data-station=\"b\">\n<div class=\"station-top\"><button type=\"button\" class=\"station-select\" data-select=\"b\" aria-pressed=\"false\"><span class=\"station-letter\">B</span> Station B</button><output class=\"bearing\" id=\"bearing-b\" for=\"slider-b\">000\u00b0</output></div>\n<div class=\"slider-row\"><button type=\"button\" data-step=\"-1\" data-id=\"b\" aria-label=\"Rotate station B left\">\u2212</button><input type=\"range\" min=\"-80\" max=\"80\" step=\"1\" id=\"slider-b\" aria-label=\"Station B bearing\"><button type=\"button\" data-step=\"1\" data-id=\"b\" aria-label=\"Rotate station B right\">+</button></div>\n<div class=\"slider-meta\"><span>West</span><span>North</span><span>East</span></div>\n<div class=\"strength-line\"><span>RELATIVE SIGNAL</span><strong class=\"strength-value\" id=\"signal-b\">0%</strong></div><div class=\"bars\" id=\"bars-b\" aria-hidden=\"true\"></div><p class=\"hint\" id=\"hint-b\"></p>\n</div>\n<div class=\"result\"><div class=\"result-line\"><span>Location estimate</span><strong id=\"estimate\">Searching</strong></div><div class=\"actions\"><button type=\"button\" id=\"confirm\" class=\"confirm\" disabled>Confirm location</button><button type=\"button\" id=\"reset\" class=\"reset\">New signal</button></div><p class=\"feedback\" id=\"feedback\" role=\"status\" aria-live=\"polite\">Align both antennas to unlock confirmation.</p></div>\n</section>\n</div>\n<footer class=\"footer\"><span>Illustrative signal model of two-station direction finding. Not measured ATLAS performance.</span></footer>\n</div>";
function mount(host,root){
'use strict';
const W=720,H=455,RAD=Math.PI/180;
const stations={a:{x:130,y:370,angle:18,color:'#60a5fa'},b:{x:590,y:370,angle:-22,color:'#2dd4bf'}};
const targets=[{x:386,y:130},{x:265,y:92},{x:476,y:156},{x:330,y:222},{x:413,y:78}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const round=v=>Math.round(v);
function bearing(from,to){return Math.atan2(to.x-from.x,from.y-to.y)/RAD}
function strength(st,target){const err=st.angle-bearing(st,target);return Math.exp(-.5*(err/15)**2)}
function polar(angle){return {x:Math.sin(angle*RAD),y:-Math.cos(angle*RAD)}}
function cross(a,b){return a.x*b.y-a.y*b.x}
function intersect(a,b){const p=polar(a.angle),q=polar(b.angle),d={x:b.x-a.x,y:b.y-a.y},det=cross(p,q);if(Math.abs(det)<.001)return null;const u=cross(d,q)/det,v=cross(d,p)/det;if(u<0||v<0)return null;const x=a.x+u*p.x,y=a.y+u*p.y;return x>=12&&x<=W-12&&y>=12&&y<=H-12?{x,y}:null}
function readiness(a,b,target){const p=intersect(a,b),sa=strength(a,target),sb=strength(b,target);return {p,sa,sb,ready:!!p&&sa>=.89&&sb>=.89&&Math.hypot(p.x-target.x,p.y-target.y)<=37}}

let scenario=0,active='a',solved=false,point=null,ready=false;
const peaks={a:null,b:null};
const $=id=>root.getElementById(id),map=$('map'),ctx=map.getContext('2d');
const inputs={a:$('slider-a'),b:$('slider-b')};
const card=id=>root.querySelector('[data-station="'+id+'"]');
const stepButtons=[...root.querySelectorAll('[data-step]')];
function syncTheme(){
  host.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';
  draw();
}
host.dataset.theme=document.documentElement.dataset.theme==='dark'?'dark':'light';
const themeObserver=new MutationObserver(syncTheme);
themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
for(const id of ['a','b']){
 const bars=$('bars-'+id);for(let i=0;i<16;i++)bars.appendChild(document.createElement('i'));
 const input=inputs[id];input.value=stations[id].angle;
 const onAngle=()=>setAngle(id,Number(input.value));
 input.addEventListener('input',onAngle);input.addEventListener('change',onAngle);
 input.addEventListener('focus',()=>select(id));
}
function select(id,redraw=true){
 active=id;
 for(const k of ['a','b']){card(k).classList.toggle('active',k===id);root.querySelector('[data-select="'+k+'"]').setAttribute('aria-pressed',String(k===id));}
 $('active-station').textContent='AIMING STATION '+id.toUpperCase();
 if(redraw)draw();
}
root.querySelectorAll('[data-select]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.select)));
stepButtons.forEach(b=>b.addEventListener('click',()=>setAngle(b.dataset.id,stations[b.dataset.id].angle+Number(b.dataset.step))));
function setAngle(id,value){
 if(solved||!Number.isFinite(value))return;
 stations[id].angle=clamp(round(value),-80,80);
 if(Number(inputs[id].value)!==stations[id].angle)inputs[id].value=stations[id].angle;
 select(id,false);update();
}
function mapPoint(e){const r=map.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function stationAt(p){
 for(const id of ['a','b']){const st=stations[id];if(Math.abs(p.x-st.x)<=53&&p.y>=st.y-34&&p.y<=st.y+68)return id;}
 return null;
}
function aimPoint(id,p){const st=stations[id];if(Math.hypot(p.x-st.x,p.y-st.y)>12)setAngle(id,bearing(st,p));}
let gesture=null;
map.addEventListener('pointerdown',e=>{
 if(e.button!==0||solved)return;
 const p=mapPoint(e),id=stationAt(p);
 if(id)select(id);
 gesture={id:active,p,x:e.clientX,y:e.clientY,pointerId:e.pointerId,touch:e.pointerType==='touch',moved:false};
 if(!gesture.touch){map.setPointerCapture?.(e.pointerId);if(!id)aimPoint(active,p);}
});
map.addEventListener('pointermove',e=>{
 if(!gesture||gesture.pointerId!==e.pointerId||gesture.touch)return;
 if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>5)gesture.moved=true;
 if(gesture.moved)aimPoint(gesture.id,mapPoint(e));
});
map.addEventListener('pointerup',e=>{
 if(!gesture||gesture.pointerId!==e.pointerId)return;
 if(gesture.touch&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<12&&!stationAt(gesture.p))aimPoint(gesture.id,mapPoint(e));
 gesture=null;
});
for(const event of ['pointercancel','lostpointercapture'])map.addEventListener(event,()=>gesture=null);
function line(x1,y1,x2,y2,col,width=1,dash=[]){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])}
function circle(x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function txt(text,x,y,color='#afc3dc',size=12,align='left',weight='500'){ctx.font=weight+' '+size+'px ui-monospace, Consolas, monospace';ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y)}
function blend(a,b,t){
 t=clamp(t,0,1);const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
 return '#'+[16,8,0].map(n=>Math.round(((x>>n)&255)*(1-t)+((y>>n)&255)*t).toString(16).padStart(2,'0')).join('');
}
function compass(angle){return String((angle+360)%360).padStart(3,'0')+'°'}
function signalLevel(s){return s>=.89?'strong':s>=.55?'rising':'weak'}
function beam(st,id,dark){
 const a=(st.angle-90)*RAD,s=stateStrength(id),reached=s>=.89,spread=11*RAD;
 const weak=st.color,warm='#e6a449',green=dark?'#58e7b3':'#087e60';
 const color=s<.55?blend(weak,warm,s/.55*.45):s<.89?blend(warm,dark?'#ffc66c':'#b77519',(s-.55)/.34):green;
 const base=dark?'#15283e':'#f4f9ff',ink=dark?'#d9eaff':'#273e55';
 const grad=ctx.createRadialGradient(st.x,st.y,0,st.x,st.y,690);
 grad.addColorStop(0,color+(reached?'60':'35'));grad.addColorStop(1,color+(reached?'18':'08'));
 ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(st.x,st.y);ctx.arc(st.x,st.y,690,a-spread,a+spread);ctx.closePath();ctx.fill();
 for(const d of [-spread,spread])line(st.x,st.y,st.x+Math.cos(a+d)*690,st.y+Math.sin(a+d)*690,color+(reached?'99':'49'),1,[3,7]);
 if(reached)line(st.x,st.y,st.x+Math.cos(a)*690,st.y+Math.sin(a)*690,color+'28',9);
 line(st.x,st.y,st.x+Math.cos(a)*690,st.y+Math.sin(a)*690,color,reached?3:active===id?2:1.5,reached?[]:[8,6]);
 // A discovered peak stays marked even if the visitor rotates away.
 if(peaks[id]){
   const p=(peaks[id].angle-90)*RAD,px=st.x+Math.cos(p)*62,py=st.y+Math.sin(p)*62;
   ctx.beginPath();ctx.arc(st.x,st.y,62,p-7*RAD,p+7*RAD);ctx.strokeStyle=green;ctx.lineWidth=4;ctx.stroke();
   circle(px,py,4,green,base,1.5);
   if(Math.abs(peaks[id].angle-st.angle)>9)line(st.x,st.y,px,py,green+'aa',1.5,[3,4]);
 }
 circle(st.x,st.y,25,st.color+'15',active===id?st.color:st.color+'77',active===id?1.8:1);
 circle(st.x,st.y,17,base,st.color,1.5);
 ctx.save();ctx.translate(st.x,st.y);ctx.rotate(st.angle*RAD);line(0,9,0,-13,st.color,2.5);line(-9,-8,9,-8,st.color,2);line(-6,-3,6,-3,st.color,2);line(-4,2,4,2,st.color,2);ctx.restore();
 circle(st.x,st.y,3,ink);
 txt('STATION '+id.toUpperCase(),st.x,st.y+44,dark?st.color:blend(st.color,'#18314c',.4),12,'center','700');
 txt(compass(st.angle)+' · '+round(s*100)+'%'+(reached?' STRONG':''),st.x,st.y+61,reached?green:ink,11,'center','700');
}
function stateStrength(id){return strength(stations[id],targets[scenario])}
function draw(){
 if(!ctx)return;
 const box=map.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
 if(map.width!==w||map.height!==h){map.width=w;map.height=h}
 ctx.setTransform(w/W,0,0,h/H,0,0);ctx.clearRect(0,0,W,H);
 const dark=host.dataset.theme==='dark';
 const bg=ctx.createLinearGradient(0,0,W,H);
 bg.addColorStop(0,dark?'#10243d':'#e8eff8');
 bg.addColorStop(1,dark?'#0a1425':'#dbe6f1');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const gridMajor=dark?'#284159':'#b5c7d9',gridMinor=dark?'#1b3048':'#cddae7',contour=dark?'#263e55':'#bdcddd',label=dark?'#8ca4bf':'#59728a',mapInk=dark?'#d9e7f7':'#3f576d';
 // Local coordinate grid and subtle terrain-like contours, not a real map.
 for(let x=40;x<W;x+=40)line(x,0,x,H,x%80===0?gridMajor:gridMinor);
 for(let y=40;y<H;y+=40)line(0,y,W,y,y%80===0?gridMajor:gridMinor);
 for(let i=1;i<7;i++){ctx.strokeStyle=contour;ctx.lineWidth=.8;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=38+i*55+Math.sin(x/105+i*.8)*12+Math.sin(x/49+i)*4;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
 for(let x=80;x<W-10;x+=80)txt(String(x).padStart(3,'0'),x,H-10,label,9,'center');
 for(let y=80;y<H-15;y+=80)txt(String(H-y).padStart(3,'0'),7,y-5,label,9);
 // North marker
 line(W-28,47,W-28,23,mapInk,1.5);line(W-28,23,W-33,31,mapInk,1.5);line(W-28,23,W-23,31,mapInk,1.5);txt('N',W-28,16,mapInk,11,'center','700');
 beam(stations.a,'a',dark);beam(stations.b,'b',dark);
 if(point){
   const color=solved?(dark?'#58e7b3':'#087e60'):(dark?'#fbbf24':'#ab6b0b');circle(point.x,point.y,15,color+'0e',color+'77');circle(point.x,point.y,5,color);
   line(point.x-22,point.y,point.x-10,point.y,color,1.5);line(point.x+10,point.y,point.x+22,point.y,color,1.5);line(point.x,point.y-22,point.x,point.y-10,color,1.5);line(point.x,point.y+10,point.x,point.y+22,color,1.5);
   const tx=clamp(point.x,79,W-79);ctx.fillStyle=dark?'#122236':'#f5fafc';ctx.fillRect(tx-70,point.y-39,140,20);txt(solved?'SOURCE LOCATED':ready?'SIGNALS AGREE':'ESTIMATED SOURCE',tx,point.y-25,color,11,'center','700');
 }
 if(solved){const t=targets[scenario];circle(t.x,t.y,8,'#4ade80');circle(t.x,t.y,20,null,'#4ade8088',2);line(t.x-4,t.y,t.x-1,t.y+3,'#0b3227',2);line(t.x-1,t.y+3,t.x+5,t.y-4,'#0b3227',2);}
}
function update(){
 const target=targets[scenario],state=readiness(stations.a,stations.b,target);point=state.p;ready=state.ready;
 for(const id of ['a','b']){
   const st=stations[id],s=stateStrength(id),aligned=s>=.89,err=bearing(st,target)-st.angle;
   $('bearing-'+id).textContent=String((st.angle+360)%360).padStart(3,'0')+'°';
   $('signal-'+id).textContent=round(s*100)+'%';
   [...$('bars-'+id).children].forEach((bar,i)=>bar.classList.toggle('on',i<Math.round(s*16)));
   card(id).classList.toggle('aligned',aligned);
   card(id).dataset.level=signalLevel(s);
   if(aligned&&(!peaks[id]||s>peaks[id].strength+1e-9))peaks[id]={angle:st.angle,strength:s};
   const peak=$('peak-'+id);
   peak.textContent=peaks[id]?compass(peaks[id].angle)+' · '+round(peaks[id].strength*100)+'% strong':'No strong signal yet';
   peak.classList.toggle('found',!!peaks[id]);
   $('hint-'+id).textContent=aligned?(ready||Math.abs(err)<3?'Strong signal · aligned':(err>0?'Strong signal · fine-tune right.':'Strong signal · fine-tune left.')):Math.abs(err)>15?(err>0?'Turn right to find a stronger signal.':'Turn left to find a stronger signal.'):(err>0?'Fine-tune slightly to the right.':'Fine-tune slightly to the left.');
   inputs[id].disabled=solved;
   inputs[id].setAttribute('aria-valuetext',$('bearing-'+id).textContent);
   stepButtons.filter(b=>b.dataset.id===id).forEach(b=>b.disabled=solved);
 }
 $('confirm').disabled=!ready||solved;
 $('estimate').textContent=solved?'Source located':ready?'Ready to confirm':point?'Bearings intersect':'Bearings not intersecting';
 $('feedback').classList.toggle('success',solved||ready);
 $('feedback').textContent=solved?'Signal found! Both stations agree on the source location.':ready?'Both signals are strong. Confirm the location.':state.sa>=.89&&state.sb>=.89?'Both signals are strong. Fine-tune the bearings to improve the intersection.':'Align both antennas to unlock confirmation.';
 draw();
}
$('confirm').addEventListener('click',()=>{if(!ready||solved)return;solved=true;update();});
$('reset').addEventListener('click',()=>{scenario=(scenario+1)%targets.length;solved=false;peaks.a=peaks.b=null;stations.a.angle=18;stations.b.angle=-22;inputs.a.value=18;inputs.b.value=-22;select('a');update();});
const sizeObserver=window.ResizeObserver?new ResizeObserver(draw):null;
if(sizeObserver)sizeObserver.observe(map);
else window.addEventListener('resize',draw);
update();
return ()=>{themeObserver.disconnect();sizeObserver?.disconnect();window.removeEventListener('resize',draw);};
}
class AtlasSignal extends HTMLElement {
  connectedCallback(){
    if(this._dispose)return;
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    root.innerHTML='<style>'+css+'</style>'+markup;
    this._dispose=mount(this,root);
  }
  disconnectedCallback(){this._dispose?.();this._dispose=null;}
}
if(!customElements.get('atlas-signal'))customElements.define('atlas-signal',AtlasSignal);
})();
