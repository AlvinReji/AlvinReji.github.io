/* Original two-dimensional Earth and fragment-shower concept. */
(function(g){
  'use strict';
  const W=960,H=540,T=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const sm=(a,b,v)=>{let q=cl((v-a)/(b-a));return q*q*(3-2*q)};
  const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q);
  const add=(a,b,q)=>a.map((v,i)=>v+b[i]*q);
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
  function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
    const h=(i,j,k)=>hash(X+i,Y+j,Z+k);
    const l=(a,b,q)=>a+(b-a)*q;
    return l(l(l(h(0,0,0),h(1,0,0),a),l(h(0,1,0),h(1,1,0),a),b),l(l(h(0,0,1),h(1,0,1),a),l(h(0,1,1),h(1,1,1),a),b),c);
  }
  function fbm(x,y,z,n=4){let v=0,a=.53;for(let i=0;i<n;i++){v+=a*noise(x,y,z);x=x*2.08+11.2;y=y*2.08-3.7;z=z*2.08+7.5;a*=.49;}return v}
  function random(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}
  function earth(ctx,dark){
    const w=ctx.canvas.width,h=ctx.canvas.height,im=ctx.createImageData(w,h),d=im.data;
    const cx=.80*w,cy=1.20*h,R=.665*w;
    // Large curved limb with layered atmosphere; cloud fields are evaluated on the sphere.
    for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const i=(py*w+px)*4,nx=(px-cx)/R,ny=(py-cy)/R,r=Math.hypot(nx,ny);
      let col=[0,0,0],alpha=0;
      if(r<1){
        const z=Math.sqrt(1-r*r);
        const lat=Math.asin(cl(-ny,-1,1)),lon=Math.atan2(nx,z);
        const lam=cl(.58*z-.52*nx-.40*ny);
        const qx=nx*3.6+9,qy=ny*3.1+3,qz=z*3.6+7;
        const terrain=fbm(qx,qy,qz,4);
        // Low contrast continents and ocean surface; predominately a Pacific-like view.
        const land=sm(.545,.67,terrain+.08*Math.cos(lon*5+lat*2)-.065*Math.cos(lat*3));
        const elevation=fbm(qx*5,qy*5,qz*5,3);
        let ocean=dark?mix([7,24,46],[24,71,111],cl(.18+lam*.66+elevation*.24)):mix([145,180,209],[187,212,232],cl(lam*.6+elevation*.4));
        let surface=dark?mix([20,43,56],[58,87,91],cl(lam*.63+elevation*.37)):mix([155,186,187],[186,205,202],lam);
        col=mix(ocean,surface,land*.78);
        // Flowing cloud systems: layered 3D turbulence, stretched with latitude and warped.
        const warp=fbm(nx*6.2+5,ny*6.2+21,z*6.2-3,3)-.5;
        const bands=fbm(nx*8.0+warp*3.4+lat*1.1,ny*15.5+warp*2.7+Math.sin(lon*4)*1.3,z*7.0+warp*2.4,5);
        const fine=fbm(nx*19+warp*2,ny*31+warp*3,z*20+warp*3,3);
        const cloud=sm(.39,.72,bands*.85+fine*.22+.10*Math.sin(lat*12+lon*1.9+warp*6));
        const cloudCol=dark?mix([38,76,106],[168,203,222],lam):mix([186,209,228],[246,250,252],lam);
        col=mix(col,cloudCol,cloud*.83);
        // Blue atmospheric limb, brightest on the upper and left facing edge.
        const rim=Math.pow(1-z,4.2),litside=cl(.6-.4*nx-.22*ny);
        col=mix(col,dark?[55,157,222]:[114,181,221],rim*litside*.94);
        col=add(col,dark?[23,65,98]:[12,25,32],rim*.20);
        alpha=1; // fully opaque planetary surface; outer atmosphere handles the edge
        if(!Number.isFinite(alpha))alpha=1;
      }else if(r<1.075){
        const k=r-1,litside=cl(.65-.4*nx-.22*ny);
        alpha=(Math.exp(-k*95)*.56+Math.exp(-k*42)*.13)*litside;
        col=dark?[64,160,230]:[110,180,225];
      }
      d[i]=cl(col[0],0,255);d[i+1]=cl(col[1],0,255);d[i+2]=cl(col[2],0,255);d[i+3]=Math.round(cl(alpha)*255);
    }
    ctx.putImageData(im,0,0);
  }
  const tracks=[
    // y, stagger, size, length, slope, speed
    [176,0,17,540,-.105,1],
    [62,.095,3.8,220,-.21,1.13], [101,-.115,4.3,265,-.17,.99],
    [139,.20,2.2,160,-.12,1.06], [228,-.12,5.1,310,.035,.94],
    [262,.09,3.2,245,.075,1.08], [316,-.23,3.9,245,.13,1.11],
    [365,.12,5.3,300,.19,.88], [431,-.05,3.4,230,.26,1.02],
    [47,-.245,2.0,115,-.16,.86], [480,.23,2.8,180,.27,.98],
    [297,.32,1.8,145,.10,.91], [116,-.36,1.6,105,-.18,.96]
  ];
  function meteor(ctx,x,y,size,len,slope,t,idx,fade,dark){
    const rot=Math.atan(slope),s=size*(1+.06*Math.sin(t*8+idx));
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    const orange=dark?'#ff9a67':'#e99574',warm=dark?'#ffd4a6':'#f7c392',
      white=dark?'#ffffed':'#fcf5e7',blue=dark?'#83c8ff':'#94c9ee',cool=dark?'#d3f3ff':'#b5d9f2';
    function ribbon(width,length,opacity,bend,colors){
      const grad=ctx.createLinearGradient(-s,0,length,0);
      grad.addColorStop(0,colors[0]);grad.addColorStop(.13,colors[1]);grad.addColorStop(.37,colors[2]);grad.addColorStop(1,colors[2]+'00');
      ctx.beginPath();ctx.moveTo(-s*.65,0);
      ctx.bezierCurveTo(s*2,-width*.68,length*.29,-width*.50-bend,length,-bend*2);
      ctx.bezierCurveTo(length*.37,width*.63-bend,s*2,width*.72,-s*.65,0);
      ctx.closePath();ctx.fillStyle=grad;ctx.globalAlpha=opacity*fade;ctx.fill();ctx.globalAlpha=1;
    }
    ribbon(s*3.8,len*1.04,.16,3,[orange,warm,blue]);
    ribbon(s*2.1,len,.39,1,[orange,warm,blue]);
    ribbon(s*1.18,len*.98,.84,0,[warm,white,blue]);
    ribbon(s*.64,len*.84,.96,0,[white,white,cool]);
    // Narrow forked ion tail and drifting hot embers.
    ribbon(s*.38,len*1.12,.33,-s*.40,[warm,cool,blue]);
    const rand=random(778+idx*127);
    for(let i=0;i<(idx===0?37:8);i++){
      const q=(rand()+t*.16)%1,yy=(rand()-.5)*(s*3+q*s*6);
      ctx.globalAlpha=fade*(1-q)*(.16+rand()*.43);ctx.fillStyle=rand()>.4?warm:blue;
      ctx.fillRect(q*len*.79,yy,1+rand()*s*.35,1+rand()*s*.12);ctx.globalAlpha=1;
    }
    const glow=ctx.createRadialGradient(0,0,0,0,0,s*3.2);
    glow.addColorStop(0,white);glow.addColorStop(.3,warm+'c9');glow.addColorStop(.55,orange+'62');glow.addColorStop(1,orange+'00');
    ctx.fillStyle=glow;ctx.globalAlpha=.73*fade;ctx.fillRect(-s*3.2,-s*3.2,s*6.4,s*6.4);
    ctx.globalAlpha=fade;ctx.fillStyle=white;ctx.beginPath();ctx.moveTo(-s*.66,0);ctx.quadraticCurveTo(-s*.20,-s*.52,s*.33,-s*.35);ctx.lineTo(s*.95,-s*.10);ctx.lineTo(s*.85,s*.15);ctx.quadraticCurveTo(-s*.12,s*.54,-s*.66,0);ctx.fill();ctx.globalAlpha=1;
    ctx.restore();
  }
  function scene(ctx,base,t,dark,full=false){
    const w=ctx.canvas.width,h=ctx.canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.scale(w/W,h/H);
    // Earth is a separate cached layer, letting the moving foreground stay lightweight.
    ctx.drawImage(base,0,0,W,H);
    const rand=random(790);
    for(let i=0;i<50;i++){let x=rand()*W,y=rand()*H,q=rand();if(x>W*.8||y>H*.82)continue;
      ctx.fillStyle=dark?'rgba(174,205,237,'+(.10+q*.25)+')':'rgba(73,127,181,'+(.06+q*.17)+')';ctx.fillRect(x,y,q>.91?2:1,q>.91?2:1);}
    tracks.forEach(([y,off,s,len,slope,speed],i)=>{
      const phase=((t/14*speed+off)%1+1)%1;
      const x=1120-phase*1550;
      const yy=y+(x-480)*slope;
      const fade=sm(0,.055,phase)*(1-sm(.85,1,phase));
      meteor(ctx,x,yy,s,len,slope,t,i,fade,dark);
    });
    ctx.restore();
  }
  g.EarthCometArt={W,H,earth,scene};
})(typeof window==='undefined'?globalThis:window);

/* Original 2D black-hole studies. All backgrounds are transparent. */
(function(global){
  const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),gauss=(d,s)=>Math.exp(-.5*(d/s)**2);
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const rgba=(v,a)=>'rgba('+v.join(',')+','+a+')';
  const list=[
    {id:'cinema',name:'01 · Cinematic lensing',desc:'White-hot disk, golden wisps and a deep circular shadow.'},
    {id:'pixel',name:'02 · Pixel Gargantua',desc:'Chunky, restrained two-tone art that matches the other space animations.'},
    {id:'photon',name:'03 · Photon crescent',desc:'A striking, uneven ring inspired by telescope imagery.'},
    {id:'blueprint',name:'04 · Monochrome orbit',desc:'Minimal line art in the site’s slate-blue palette.'},
    {id:'vortex',name:'05 · Accretion vortex',desc:'A tilted, swirling disk with distinct spiral filaments.'}
  ];
  function seed(n){return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};}
  function raster(ctx,id,dark,t=0){
    const w=ctx.canvas.width,h=ctx.canvas.height,im=ctx.createImageData(w,h),d=im.data;
    const R=h*.235, cx=w*.52, cy=h*.50, tilt=id==='vortex'?-.35:-.17;
    const ca=Math.cos(tilt),sa=Math.sin(tilt);
    const pixel=id==='pixel',blue=id==='blueprint';
    const cool=dark?[129,165,208]:[80,112,151],black=dark?[3,6,12]:[43,49,65];
    const warm=dark?[231,111,43]:[170,89,53],gold=dark?[255,192,116]:[202,139,85],white=dark?[255,252,227]:[255,246,220];
    for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const u=(px-cx)/R,v=(py-cy)/R,x=u*ca+v*sa,y=-u*sa+v*ca,r=Math.hypot(x,y),th=Math.atan2(y,x);
      const gap=Math.max(0,r-1);
      const tex=.79+.13*Math.sin(32*r+3*Math.sin(th*8))+.08*Math.sin(49*r-th*17);
      let hot=0,soft=0,core=0;
      if(id==='cinema'||pixel){
        // Warped far-side disk: arched arcs above/below and an edge-on near image.
        const ell=Math.hypot(x/1.10,y/1.00),ang=Math.atan2(y,x/1.10);
        const az=.62+.38*Math.abs(Math.sin(ang));
        const upper=y<0?1:.82;
        const bend=1.19+.025*Math.cos(ang*3);
        hot+=.92*gauss(ell-bend,.042)*az*upper;
        hot+=.59*gauss(ell-1.32,.075)*az*upper*tex;
        soft+=.55*gauss(ell-1.42,.19)*az*upper*tex;
        soft+=.14*gauss(ell-1.55,.31)*az;
        // Near-side disk: flat at the center and spreads toward the outer edges.
        const edge=Math.exp(-Math.pow(Math.abs(x)/2.9,5));
        const warp=.035+.055*Math.sin(x*1.3)+.035*x*x;
        const ddy=y-warp,thick=.075+.035*Math.abs(x);
        const streak=.90+.08*Math.sin(ddy*130+x*4)+.02*Math.sin(x*48);
        hot+=1.35*gauss(ddy,thick*.47)*edge*streak;
        hot+=.68*gauss(ddy-.035,thick*1.1)*edge*streak;
        soft+=.55*gauss(ddy+.02,thick*2.3)*edge;
        soft+=.19*gauss(ddy,thick*4.0)*edge;
        hot+=.36*gauss(r-1.025,.015);
        core=cl((1.015-r)*35);
      }else if(id==='photon'){
        const asym=.20+.80*((1+Math.cos(th-2.23))*.5)**1.1;
        const distorted=1.04+.028*Math.sin(th*3)+.035*Math.sin(th*7+.4);
        const width=.065+.085*asym;
        const turbulence=.81+.14*Math.sin(th*19+12*r)+.05*Math.sin(th*36);
        hot=1.19*gauss(r-distorted,width*.53)*asym*turbulence;
        soft=.87*gauss(r-distorted,width*1.64)*asym*turbulence;
        soft+=.17*gauss(r-1.13,.34)*asym;
        core=cl((.90-r)*25);
      }else if(id==='vortex'){
        const er=Math.hypot(x,y/.64),a=Math.atan2(y/.64,x);
        const envelope=cl((er-.98)*12)*Math.exp(-(((er-1.38)/.63)**2));
        const spiral=a*3.0-6.9*Math.log(Math.max(er,.3));
        const arms=Math.pow((.5+.5*Math.cos(spiral)),5);
        const filament=.50+.50*Math.sin(48*er+4*Math.sin(a*4)-a*3);
        hot=envelope*(.15+arms*.88)*(.58+.42*filament);
        soft=envelope*(.30+.47*arms)*(.75+.25*tex);
        hot+=.73*gauss(er-1.075,.052)*(.65+.35*Math.cos(a-.35));
        soft+=.16*gauss(er-1.8,.70);
        core=cl((.997-er)*32);
      }else{
        // A deliberately sparse technical drawing rendered as thin contours.
        const el=Math.hypot(x/1.05,y),edge=Math.exp(-Math.pow(Math.abs(x)/2.6,6));
        hot=.72*gauss(el-1.08,.016)+.53*gauss(el-1.24,.015)+.29*gauss(el-1.44,.012);
        hot+=.62*gauss(y-.045,.019)*edge+.34*gauss(y+.082,.012)*edge+.34*gauss(y-.15,.012)*edge;
        soft=.12*gauss(el-1.16,.12)+.08*gauss(y,.12)*edge;
        core=.92*cl((1.03-r)*32);
      }
      let power=cl(hot+soft),a=cl(core+(1-core)*power*.91);
      let col=blue?mix(cool,dark?[207,228,250]:[139,171,207],cl(hot)):mix(warm,gold,cl(hot*.88));
      if(!blue)col=mix(col,white,cl((hot-.46)*1.18));
      if(pixel){
        power=power>.72?1:power>.35?.57:power>.13?.23:0;
        a=cl(core+(1-core)*power*.80);
        col=mix(dark?[102,131,174]:[86,112,149],dark?[195,221,246]:[178,200,225],power>.55?1:0);
      }
      if(core>.01){const cover=cl(hot+soft*.55);col=mix(black,col,cover);}
      const i=4*(py*w+px);d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=Math.round(a*255);
    }
    ctx.putImageData(im,0,0);
  }
  function frame(ctx,base,id,dark,t,lens=0){
    const w=ctx.canvas.width,h=ctx.canvas.height,R=h*.235,cx=w*.52,cy=h*.50;
    ctx.clearRect(0,0,w,h);
    const rand=seed(37);
    for(let i=0;i<28;i++){
      let x=rand()*w,y=rand()*h;const a=.08+.21*(.5+.5*Math.sin(t*.55+rand()*TAU));
      if(lens>0){
        const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),pull=lens*R*.40*Math.exp(-(((d-R*1.55)/(R*1.4))**2));
        if(d>R*.8){x-=dx/d*pull;y-=dy/d*pull;ctx.strokeStyle=dark?'rgba(170,194,224,.25)':'rgba(100,130,165,.26)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx/d*pull*.5,y+dy/d*pull*.5);ctx.stroke();}
      }
      ctx.fillStyle=dark?'rgba(155,186,226,'+a+')':'rgba(104,137,173,'+a+')';
      ctx.fillRect(Math.floor(x),Math.floor(y),1,1);
    }
    ctx.globalAlpha=.94+.06*Math.sin(t*.48);
    ctx.drawImage(base,0,0,w,h);ctx.globalAlpha=1;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(id==='vortex'?-.35:-.17);
    let r=seed(729);
    const col=id==='pixel'||id==='blueprint'?(dark?[206,230,255]:[74,107,148]):(dark?[255,228,178]:[163,111,66]);
    for(let j=0;j<(id==='blueprint'?14:55);j++){
      const q=r(),q2=r(),q3=r();
      let x,y;
      if(id==='cinema'||id==='pixel'){
        if(j%3===0){const a=q*TAU+t*(.18+q2*.10),rr=R*(1.2+q3*.16);x=Math.cos(a)*rr*1.10;y=Math.sin(a)*rr;}
        else{const k=(q+t*(.023+q2*.019))%1;x=(k-.5)*R*5.7;y=R*(.035+.055*Math.sin(x/R*1.3)+.035*(x/R)**2)+(q3-.5)*R*.17;}
      }else if(id==='photon'){const a=q*TAU+t*.20,rr=R*(1.03+(q2-.5)*.11);x=Math.cos(a)*rr;y=Math.sin(a)*rr;}
      else if(id==='vortex'){const rr=R*(1.07+q2*1.35),a=q*TAU+t*.35/(rr/R);x=Math.cos(a)*rr;y=Math.sin(a)*rr*.64;}
      else{const a=q*TAU+t*.16,rr=R*(j%2?1.24:1.08);x=Math.cos(a)*rr*1.05;y=Math.sin(a)*rr;}
      ctx.fillStyle=rgba(col,(.12+q3*.40)*(.60+.40*Math.sin(t*1.6+j)**2));
      const size=id==='pixel'?1:(j%5===0?1.6:1);
      ctx.fillRect(Math.round(x),Math.round(y),size,1);
    }
    ctx.restore();
  }
  global.BlackHoleArt={list,raster,frame};
})(typeof window==='undefined'?globalThis:window);

/* Original lightweight pixel-space vignettes. No external assets or libraries. */
(() => {
  'use strict';
  const W=192,H=112, TAU=Math.PI*2;
  const palette={
    light:{ink:'#536a85',mid:'#8199b4',light:'#b6c9df',glow:'#759fce',deep:'#35445e',star:'#7899bd',hole:'#60718d',ring:'#9daaca',hot:'#bd927b',mars:'#c9a38f',mars2:'#dfc1ac',dust:'#c58e73'},
    dark:{ink:'#839bbd',mid:'#5b759c',light:'#b1c7e5',glow:'#83b8f3',deep:'#273950',star:'#8cabc9',hole:'#070e1a',ring:'#9fb4d5',hot:'#d4a18a',mars:'#926e64',mars2:'#b58a75',dust:'#d2a388'}
  };
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const fract=x=>x-Math.floor(x);
  const rng=(seed)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  function rect(c,x,y,w,h,col,a=1){c.globalAlpha=a;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));c.globalAlpha=1;}
  function line(c,x,y,x2,y2,col,w=1,a=1){c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(x2),Math.round(y2));c.stroke();c.globalAlpha=1;}
  function ellipse(c,x,y,rx,ry,col,a=1,rot=0,stroke=0,start=0,end=TAU){
    c.globalAlpha=a;c.beginPath();c.ellipse(x,y,rx,ry,rot,start,end);
    if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke();}else{c.fillStyle=col;c.fill();}
    c.globalAlpha=1;
  }
  function poly(c,coords,col,a=1){c.globalAlpha=a;c.fillStyle=col;c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill();c.globalAlpha=1;}
  function stars(c,p,t,seed,n=25,w=W,h=H){
    let r=rng(seed);
    for(let i=0;i<n;i++){
      const x=4+r()*(w-8),y=4+r()*(h-8),phase=r()*TAU,brightness=.16+.34*(.5+.5*Math.sin(t*.7+phase));
      rect(c,x,y,1,1,p.star,brightness);
      if(i%9===0){rect(c,x-1,y,3,1,p.star,brightness*.63);rect(c,x,y-1,1,3,p.star,brightness*.63);}
    }
  }
  function disc(c,x,y,r,p,kind='planet',angle=0){
    ellipse(c,x,y,r,r,p.mid,.87);
    c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
    ellipse(c,x-r*.32,y-r*.22,r*.87,r*.88,p.light,.72);
    if(kind==='planet'){
      for(let j=0;j<4;j++){
        const yy=y-r*.64+j*r*.39+Math.sin(angle+j)*r*.06;
        ellipse(c,x-r*.14,yy,r*.97,r*.105,p.ink,.35,-.18);
        ellipse(c,x-r*.24,yy-r*.13,r*.88,r*.04,p.glow,.44,-.18);
      }
    }else{
      let rnd=rng(29);for(let j=0;j<10;j++){
        const xx=x+(rnd()-.5)*r*1.65,yy=y+(rnd()-.5)*r*1.65,rr=1+rnd()*r*.20;
        ellipse(c,xx,yy,rr,rr*.72,p.ink,.26);ellipse(c,xx-rr*.25,yy+rr*.15,rr*.67,rr*.35,p.light,.31);
      }
    }
    c.restore();
    ellipse(c,x,y,r,r,p.ink,.44,0,1);
  }
  // The approved Earth scene uses precomputed, transparent planetary art.
  // Only the foreground fragments redraw each frame, keeping page startup light.
  const earthBases=new Map();
  function meteor(c,p,t){
    const dark=p.hole==='#070e1a',key=dark?'dark':'light',A=window.EarthCometArt;
    if(!A)return;
    if(!earthBases.has(key)){
      const entry={base:null};earthBases.set(key,entry);
      const rerender=()=>{const home=sceneList.find(s=>s.canvas===c.canvas);if(home)render(home);};
      const fallback=()=>{const base=document.createElement('canvas');base.width=A.W;base.height=A.H;A.earth(base.getContext('2d'),dark);entry.base=base;rerender();};
      const img=new Image();
      img.onload=()=>{entry.base=img;rerender();};
      img.onerror=fallback;
      img.src=dark?'assets/earth-dark.png':'assets/earth-light.png';
    }
    const base=earthBases.get(key).base;
    if(base)A.scene(c,base,t,dark,false);
  }
  function orbit(c,p,t,state){
    stars(c,p,t,19,24);
    const x=81,y=53,theta=t*.38;
    // Elliptical orbit, a moon visibly passes in front of and behind the planet.
    for(let i=0;i<78;i++){
      const a=i/78*TAU,px=x+62*Math.cos(a),py=y+27*Math.sin(a);
      if(i%3!==0)rect(c,px,py,1,1,p.star,.43);
    }
    const mx=x+62*Math.cos(theta),my=y+27*Math.sin(theta);
    const moon=()=>{disc(c,mx,my,5.2,p,'moon');rect(c,mx-1,my-2,1,1,p.light,.7);};
    if(Math.sin(theta)<0)moon();
    // Planetary ring far side, then sphere, then near side.
    ellipse(c,x,y,40,12,p.ink,.44,-.32,2,Math.PI,TAU);
    ellipse(c,x,y,47,16,p.glow,.32,-.32,1,Math.PI,TAU);
    disc(c,x,y,24,p,'planet',theta);
    ellipse(c,x,y,40,12,p.ink,.56,-.32,2,0,Math.PI);
    ellipse(c,x,y,47,16,p.glow,.45,-.32,1,0,Math.PI);
    if(Math.sin(theta)>=0)moon();
    rect(c,159,29,2,1,p.star,.38);rect(c,160,28,1,3,p.star,.32);
    if(state.orbits){
      const a=state.angle||0,rx=state.orbits%2?49:73,ry=state.orbits%2?20:34;
      const sx=x+Math.cos(a)*rx,sy=y+Math.sin(a)*ry;
      for(let i=0;i<40;i++){const k=i*TAU/40;rect(c,x+Math.cos(k)*rx,y+Math.sin(k)*ry,1,1,p.glow,.32);}
      rect(c,sx-8,sy-2,6,4,p.deep,.9);rect(c,sx+3,sy-2,6,4,p.deep,.9);
      rect(c,sx-7,sy-1,4,2,p.glow,.95);rect(c,sx+4,sy-1,4,2,p.glow,.95);
      rect(c,sx-2,sy-4,5,8,p.light,1);rect(c,sx-1,sy-2,3,4,p.ink,1);
    }
  }
  // Approved option 1: cached cinematic lensing artwork, with moving disk particles.
  const blackholeBases=new Map();
  function blackhole(c,p,t,state){
    const dark=p.hole==='#070e1a', A=window.BlackHoleArt;
    if(!A)return;
    const key=dark?'dark':'light';
    if(!blackholeBases.has(key)){
      const base=document.createElement('canvas');
      base.width=c.canvas.width;base.height=c.canvas.height;
      A.raster(base.getContext('2d'),'cinema',dark);
      blackholeBases.set(key,base);
    }
    A.frame(c,blackholeBases.get(key),'cinema',dark,t,state.lens||0);
  }
  function rover(c,p,t,state){
    stars(c,p,t,73,15);
    const terrain=[[6,92],[15,87],[32,86],[47,83],[65,87],[85,85],[104,86],[125,82],[150,85],[171,87],[187,93],[187,110],[6,110]];
    poly(c,terrain,p.mars2,.47);
    poly(c,[[6,96],[33,93],[52,95],[77,91],[104,94],[132,90],[162,96],[187,95],[187,110],[6,110]],p.mars,.24);
    let r=rng(33);for(let j=0;j<22;j++){let x=13+r()*166,y=93+r()*13;rect(c,x,y,2+r()*6,1,p.mars,.28);}
    // Six-wheel rover, with suspension, chassis, mast, camera and drill.
    const age=state.sampleAt==null?-1:t-state.sampleAt;
    const mission=age>=0;
    const phase=mission?clamp(age/4):fract(t/8);
    const x=72+(mission?Math.round(57*smooth(4,7,age)):0),y=62;
    const down=mission?smooth(0,.24,phase)*(1-smooth(.65,1,phase)):smooth(.06,.35,phase)*(1-smooth(.72,.97,phase));
    const wheel=(a,b,far)=>{ellipse(c,a,b,5.5,5.5,p.deep,far?.51:.86);ellipse(c,a,b,3,3,p.ink,.69);rect(c,a-1,b-1,2,2,p.light,.6);};
    [x-16,x,x+16].forEach(a=>wheel(a,y+16,true));
    line(c,x-22,y+9,x-16,y+20,p.ink,2,.8);line(c,x-16,y+20,x+2,y+10,p.ink,2,.8);line(c,x+2,y+10,x+16,y+20,p.ink,2,.8);
    rect(c,x-25,y-4,47,14,p.ink,.77);rect(c,x-22,y-6,41,4,p.light,.9);rect(c,x-19,y+1,36,5,p.mid,.89);rect(c,x+10,y-2,8,7,p.deep,.8);
    rect(c,x-10,y-20,3,16,p.ink,.9);rect(c,x-15,y-23,14,7,p.light,.88);rect(c,x-13,y-21,4,4,p.deep,.92);rect(c,x-6,y-21,3,3,p.deep,.92);
    line(c,x+6,y-4,x+16,y-15,p.ink,1,.85);ellipse(c,x+15,y-16,5,2,p.light,.8,-.32,1);
    [x-19,x,x+19].forEach(a=>wheel(a,y+22,false));
    // Articulated arm lowers drill into the soil, then retracts.
    const shoulder=[x+19,y+3],elbow=[x+33,y-1+down*8],wrist=[x+45,y+4+down*12];
    line(c,...shoulder,...elbow,p.deep,4,.85);line(c,...shoulder,...elbow,p.light,2,.9);
    line(c,...elbow,...wrist,p.deep,4,.85);line(c,...elbow,...wrist,p.mid,2,.95);
    ellipse(c,...elbow,2.5,2.5,p.ink,.9);rect(c,wrist[0]-2,wrist[1]-2,5,8,p.ink,.85);
    rect(c,wrist[0],wrist[1]+6,1,5+down*6,p.deep,.87);
    if(down>.72){for(let j=0;j<9;j++){const k=fract(t*.85+j*.23),dx=(j%2?1:-1)*(2+k*13);rect(c,wrist[0]+dx,90-k*14,1,1,p.dust,(1-k)*.7);}}
    // A small sample hole persists while the rover retracts.
    ellipse(c,wrist[0],93,4,1.2,p.mars,.55*down);
    if(mission&&age>3.1){rect(c,117,91,4,2,p.deep,.75);rect(c,x+12,y-8,5,5,p.glow,.95);}
    if(mission&&age>4&&age<7){for(let i=0;i<5;i++)rect(c,x-24-i*4,y+22-(i%3),2,1,p.dust,.45);}
    if(mission&&age>8)state.sampleAt=null;
  }
  // Click-driven attitude slew. A smoothstep profile gives gentle start/stop;
  // opposite pairs of tiny pixel jets suggest spin-up and braking.
  const SAT_SLEW_DURATION=1.45;
  function satOrientation(t,state){
    if(state.slewAt==null)return state.satOrientation||0;
    return lerp(state.slewFrom,state.slewTo,smooth(0,SAT_SLEW_DURATION,t-state.slewAt));
  }
  function satellite(c,p,t,state){
    stars(c,p,t,91,24);
    const a=state.satAngle||0, x=97+Math.cos(a)*20,y=52+Math.sin(a)*9;
    // Earth limb and hovering spacecraft in distant orbit.
    ellipse(c,157,120,69,45,p.glow,.11,-.18);
    ellipse(c,157,120,69,45,p.star,.34,-.18,1);
    ellipse(c,157,124,64,41,p.mid,.14,-.18);
    c.save();c.translate(Math.round(x),Math.round(y));c.rotate(-.30+Math.sin(t*.38)*.15+satOrientation(t,state));
    rect(c,-42,-10,28,20,p.deep,.75);rect(c,14,-10,28,20,p.deep,.75);
    for(let k=-39;k<=39;k+=7){if(Math.abs(k)<14)continue;rect(c,k,-8,5,16,p.glow,.59);line(c,k,-1,k+4,-1,p.light,1,.45);}
    line(c,-14,0,14,0,p.ink,2,.86);
    rect(c,-9,-13,18,26,p.ink,.85);rect(c,-7,-11,13,21,p.light,.85);
    rect(c,-4,-6,8,10,p.mid,.75);rect(c,5,-11,4,21,p.deep,.54);
    line(c,0,-13,0,-24,p.ink,1,.9);ellipse(c,0,-24,9,4,p.light,.9,-.2);ellipse(c,0,-24,9,4,p.ink,.6,-.2,1);
    rect(c,-1,-28,2,4,p.ink,.77);
    // Short pulses at opposite corners; reverse the pair for braking.
    if(state.slewAt!=null){
      const age=t-state.slewAt,phase=age/SAT_SLEW_DURATION;
      if(phase>=0&&phase<1&&(phase<.24||phase>.76)){
        const braking=phase>.76,frac=braking?(phase-.76)/.24:phase/.24;
        const pulse=Math.sin(Math.PI*frac)*(.7+.3*Math.sin(t*38)**2);
        const dir=braking?-1:1;
        for(const side of [-1,1]){
          // Exhaust extends from the bus corners, not the solar panels.
          const px=side*7,py=side*dir*13;
          for(let j=0;j<4;j++){
            const yy=py+side*dir*(2+j*2);
            rect(c,px-(j%2),yy,2,2,j===0?p.light:j===1?p.hot:p.glow,pulse*(1-j*.19));
          }
        }
      }
    }
    c.restore();
    if(Math.sin(t*1.8)>0)rect(c,x+1,y-3,2,2,p.light,.9);
  }
  function moon(c,p,t,state){
    stars(c,p,t,123,28);
    // A crescent moon with a tiny lunar module descending to its horizon.
    const x=67,y=82;
    ellipse(c,x,y,36,36,p.mid,.64);
    c.save();c.beginPath();c.arc(x,y,36,0,TAU);c.clip();
    ellipse(c,x-10,y-8,30,34,p.light,.61);
    ellipse(c,x+13,y-6,31,35,p.ink,.26);
    for(const [dx,dy,r] of [[-15,-9,5],[-6,14,4],[6,-15,6],[-20,12,3]])ellipse(c,x+dx,y+dy,r,r*.62,p.ink,.22);
    c.restore();
    const u=state.flag?1:state.contactAt==null?(matchMedia('(prefers-reduced-motion: reduce)').matches?1:0):clamp((t-state.contactAt)/5),desc=smooth(.08,.70,u),fade=state.flag?1:smooth(0,.13,u);
    const lx=85,ly=10+desc*31;
    rect(c,lx-6,ly-5,12,9,p.light,fade*.87);rect(c,lx-4,ly-8,8,4,p.ink,fade*.8);
    rect(c,lx-3,ly-4,6,3,p.deep,fade*.8);
    line(c,lx-6,ly+2,lx-12,ly+10,p.ink,1,fade*.8);line(c,lx+6,ly+2,lx+12,ly+10,p.ink,1,fade*.8);
    rect(c,lx-14,ly+10,5,1,p.ink,fade*.8);rect(c,lx+9,ly+10,5,1,p.ink,fade*.8);
    if(u<.70){poly(c,[[lx-3,ly+5],[lx+3,ly+5],[lx,ly+14+Math.sin(t*22)*3]],p.glow,fade*.56);}
    ellipse(c,125,40,11,5,p.star,.13,-.25,1);
    if(state.flag){
      const fx=105,fy=47;rect(c,fx,fy-17,1,19,p.ink,1);rect(c,fx+1,fy-17,18,11,p.deep,1);
      // tiny pixel lettering "AR"
      const glyphs=[['010','101','111','101','101'],['110','101','110','101','101']];
      glyphs.forEach((g,j)=>g.forEach((row,i)=>[...row].forEach((v,k)=>{if(v==='1')rect(c,fx+4+j*5+k,fy-15+i,1,1,p.light,1);})));
      rect(c,fx-2,fy+1,5,1,p.ink,.9);
    }
  }

  const descriptors=[
    ['home','meteor',meteor,960,540],['about','orbit',orbit,W,H],
    ['education','blackhole',blackhole,380,210],['experience','rover',rover,W,H],
    ['projects','satellite',satellite,W,H],['contact','moon',moon,W,H]
  ];
  const sceneList=descriptors.map(([id,name,draw,w,h])=>{
    const section=document.getElementById(id); if(!section)return null;
    const layer=document.createElement('div');layer.className='space-background space-background--'+name;layer.setAttribute('aria-hidden','true');
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;
    ctx.imageSmoothingEnabled=false;layer.appendChild(canvas);section.prepend(layer);
    return {section,layer,canvas,ctx,draw,name,visible:false,time:name==='meteor'?5.8:name==='rover'?3:1.2,state:{},last:0};
  }).filter(Boolean);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width: 900px)');
  let pending=0,lastFrame=0;
  const theme=()=>document.documentElement.dataset.theme==='dark'?palette.dark:palette.light;
  function render(s){s.ctx.clearRect(0,0,s.canvas.width,s.canvas.height);s.draw(s.ctx,theme(),s.time,s.state);}
  const controls={
    orbit:['Launch satellite','Change satellite orbit'],
    blackhole:['Warp nearby stars','Reset star field'],
    rover:['Collect Mars sample','Collect another sample'],
    satellite:['Perform satellite attitude maneuver','Perform another satellite attitude maneuver'],
    moon:['Deploy lunar flag','Reset lunar flag']
  };
  const announce=document.createElement('div');announce.className='space-live-status';announce.setAttribute('role','status');announce.setAttribute('aria-live','polite');document.body.appendChild(announce);
  let announceTimer;
  function status(message){announce.textContent=message;announce.classList.add('show');clearTimeout(announceTimer);announceTimer=setTimeout(()=>announce.classList.remove('show'),2400);}
  window.portfolioSpaceStatus=status;
  function activate(s){
    const st=s.state;
    if(s.name==='orbit'){st.orbits=(st.orbits||0)+1;st.angle=st.orbits===1?-.9:st.angle;status(st.orbits===1?'SATELLITE IN ORBIT':'ORBIT ADJUSTED');}
    if(s.name==='blackhole'){st.lockLens=!st.lockLens;st.lens=st.lockLens?1:0;status(st.lockLens?'LENSING EFFECT ACTIVE':'STAR FIELD RESET');}
    if(s.name==='rover'){st.sampleAt=s.time;st.sampleReported=false;if(media.matches){st.sampleAt=s.time-7.2;st.sampleReported=true;status('MARS SAMPLE COLLECTED');}else status('SAMPLE COLLECTION INITIATED');}
    if(s.name==='satellite'){
      const current=satOrientation(s.time,st);
      st.slewFrom=current;st.slewTo=current+Math.PI/2;
      if(media.matches){st.satOrientation=st.slewTo;st.slewAt=null;status('SATELLITE REORIENTED');}
      else{st.slewAt=s.time;status('SATELLITE ATTITUDE MANEUVER');}
    }
    if(s.name==='moon'){st.flag=!st.flag;if(!st.flag)st.contactAt=s.time;status(st.flag?'AR FLAG DEPLOYED':'LUNAR LANDER RESET');}
    const label=controls[s.name][(st.orbits||st.lockLens||st.sampleAt!=null&&s.name==='rover'||st.flag)?1:0];
    s.canvas.setAttribute('aria-label',label);
    render(s);schedule();
  }
  // The original artwork is the control. Keep the canvas behind the content
  // and route clicks through the section only when they hit the visible art.
  // Never block real links, form fields, cards, or readable foreground text.
  const protectedTarget='a,button,input,textarea,select,label,summary,[contenteditable],.project-card,.contact-item,.timeline-content,.experience-card,p,h1,h2,h3,h4,h5,h6,li,.section-label,.skill-tags,.project-tags';
  const hitZones={
    orbit:[.035,.06,.85,.86],
    blackhole:[.12,.10,.88,.91],
    rover:[.12,.28,.93,.88],
    satellite:[.20,.10,.91,.84],
    moon:[.14,.035,.66,.98]
  };
  function hitsArt(s,e){
    if(e.target!==s.canvas&&e.target?.closest?.(protectedTarget))return false;
    const r=s.canvas.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(s.name==='satellite'){
      const a=s.state.satAngle||0,cx=97+Math.cos(a)*20,cy=52+Math.sin(a)*9;
      const dx=x*W-cx,dy=y*H-cy,rot=-.30+Math.sin(s.time*.38)*.15+satOrientation(s.time,s.state);
      const lx=dx*Math.cos(rot)+dy*Math.sin(rot),ly=-dx*Math.sin(rot)+dy*Math.cos(rot);
      return Math.abs(lx)<=46&&ly>=-31&&ly<=15;
    }
    const [x0,y0,x1,y1]=hitZones[s.name];
    return x>=x0&&x<=x1&&y>=y0&&y<=y1;
  }
  sceneList.forEach(s=>{
    if(!controls[s.name])return;
    // Give keyboard and assistive-technology users the same interaction
    // on the canvas, without creating a separate visible action button.
    s.layer.removeAttribute('aria-hidden');
    s.canvas.removeAttribute('aria-hidden');
    s.canvas.classList.add('interactive-space-art');
    s.canvas.setAttribute('role','button');
    s.canvas.setAttribute('aria-label',controls[s.name][0]);
    s.canvas.tabIndex=0;
    s.canvas.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(s);}
    });
    s.section.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0)return;
      if(!(e.target===s.canvas&&e.detail===0)&&!hitsArt(s,e))return;
      if(window.getSelection?.()?.isCollapsed===false)return;
      activate(s);
    });
    s.section.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch')return;
      s.section.classList.toggle('space-art-hover',hitsArt(s,e));
      if(s.name==='blackhole'&&!media.matches){
        const r=s.canvas.getBoundingClientRect(),cx=r.left+r.width*.52,cy=r.top+r.height*.5;
        const d=Math.hypot(e.clientX-cx,e.clientY-cy);
        s.state.hoverLens=clamp(1-d/(r.width*.6));schedule();
      }
    },{passive:true});
    s.section.addEventListener('pointerleave',()=>{
      s.section.classList.remove('space-art-hover');
      if(s.name==='blackhole'){s.state.hoverLens=0;schedule();}
    });
  });
  function tick(now){
    pending=0;
    if(document.hidden||media.matches||(document.documentElement.classList.contains('engineering-notebook-pending')||(document.documentElement.classList.contains('engineering-notebook-playing')&&!document.documentElement.classList.contains('engineering-notebook-revealing'))))return;
    if(now-lastFrame>=(compact.matches?67:40)){
      const dt=Math.min(.1, (now-(lastFrame||now))/1000);
      sceneList.forEach(s=>{if(s.visible){
        s.time+=dt;
        const st=s.state;
        if(s.name==='orbit'&&st.orbits)st.angle=(st.angle||0)+dt*(st.orbits%2?1.4:-1);
        if(s.name==='satellite'){
          st.satAngle=(st.satAngle||0)+dt*.31;
          if(st.slewAt!=null&&s.time-st.slewAt>=SAT_SLEW_DURATION){
            st.satOrientation=st.slewTo%TAU;st.slewAt=null;
          }
        }
        if(s.name==='blackhole')st.lens=lerp(st.lens||0,st.lockLens?1:st.hoverLens||0,Math.min(1,dt*6));
        if(s.name==='moon'&&st.contactAt==null)st.contactAt=s.time;
        if(s.name==='rover'&&st.sampleAt!=null&&s.time-st.sampleAt>=3.7&&!st.sampleReported){st.sampleReported=true;status('MARS SAMPLE COLLECTED');}
        render(s);
      }});
      lastFrame=now;
    }
    if(sceneList.some(s=>s.visible))pending=requestAnimationFrame(tick);
  }
  function schedule(){if(!pending&&!document.hidden&&!media.matches&&!(document.documentElement.classList.contains('engineering-notebook-pending')||(document.documentElement.classList.contains('engineering-notebook-playing')&&!document.documentElement.classList.contains('engineering-notebook-revealing')))&&sceneList.some(s=>s.visible)){lastFrame=0;pending=requestAnimationFrame(tick);}}
  function refresh(){sceneList.forEach(render);if(media.matches&&pending){cancelAnimationFrame(pending);pending=0;}else schedule();}
  sceneList.forEach(render);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{const s=sceneList.find(a=>a.section===e.target);if(s)s.visible=e.isIntersecting;});schedule();},{rootMargin:'80px 0px'});
    sceneList.forEach(s=>observer.observe(s.section));
  }else{sceneList.forEach(s=>s.visible=true);schedule();}
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&pending){cancelAnimationFrame(pending);pending=0;}else schedule();});
  window.addEventListener('engineering-notebook-resume',schedule);
  if(media.addEventListener)media.addEventListener('change',refresh);
})();
