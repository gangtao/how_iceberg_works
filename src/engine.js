/* Waterline theme. Stage is an SVG, viewBox 1280 x 600.
   Each slide sets a waterline WL: above it is sky (light), below it is sea (dark).
   Small metadata lives above the water, the big mass of data files below.
   Helpers pick light or dark colours by the y they are drawn at. */
const NS='http://www.w3.org/2000/svg';
const sv=document.getElementById('sv');
const C={ink:'#123B5E',acc:'#2C79B8',mute:'#5E7C96',ice:'#9FD6F5',foam:'#EAF6FD',umute:'#BFE3F7',
  hl:'#FFB547',hlInk:'#3A2A00',bad:'#FF7A6B',ok:'#4FD1A1',vio:'#B9A7F5',navy:'#0C2C4C'};
const TH={font:'Nunito, "Noto Sans SC", sans-serif',mono:'"JetBrains Mono", "Noto Sans SC", monospace'};
let WL=200;
const U=y=>y>WL; // under water?
const tc=y=>U(y)?C.foam:C.ink, mc=y=>U(y)?C.umute:C.mute, lc=y=>U(y)?C.ice:C.acc;
const HL={new:C.hl,del:C.bad,ok:C.ok,vio:C.vio};

function E(tag,a={},p){const e=document.createElementNS(NS,tag);for(const k in a){if(k==='text')e.textContent=a[k];else if(a[k]!==undefined&&a[k]!=='')e.setAttribute(k,a[k]);}(p||sv).appendChild(e);return e;}
function G(p,x=0,y=0,o){const g=E('g',{},p);g._x=x;g._y=y;g._s=1;place(g);if(o!=null)g.style.opacity=o;return g;}
function place(g){g.setAttribute('transform',`translate(${g._x} ${g._y}) scale(${g._s})`);}
/* text: colour follows the water unless o.fill; y is the absolute y used to decide (o.at) */
/* presentation floor: nothing under 16, and small labels step up so they read from the back of a room; o.raw keeps a size as given */
function fs(n){return n>=18?n:n>=15?n+2:16;}
function txt(p,x,y,s,o={}){const at=o.at??y;return E('text',{x,y,'font-size':o.raw?(o.size||20):fs(o.size||20),'font-weight':o.w||800,fill:o.fill||(o.dim?mc(at):tc(at)),'text-anchor':o.a||'middle','dominant-baseline':'central','font-family':o.mono?TH.mono:TH.font,text:s,opacity:o.op},p);}
function ico(p,name,cx,cy,size,color,sw){if(name&&name.startsWith('logo-')){const g=E('g',{transform:`translate(${cx-size/2} ${cy-size/2}) scale(${size/24})`},p);g.innerHTML=ICONS[name]||'';return g;}
  const g=E('g',{transform:`translate(${cx-size/2} ${cy-size/2}) scale(${size/24})`,fill:'none',stroke:color,'stroke-width':sw||2,'stroke-linecap':'round','stroke-linejoin':'round'},p);g.innerHTML=ICONS[name]||'';return g;}
function defs(){
  const d=E('defs');
  const gr=(id,a,b,o1=1,o2=1)=>{const g=E('linearGradient',{id,x1:0,y1:0,x2:0,y2:1},d);E('stop',{offset:0,'stop-color':a,'stop-opacity':o1},g);E('stop',{offset:1,'stop-color':b,'stop-opacity':o2},g);};
  gr('sky','#F5FBFF','#D3EAF9');gr('sea','#2C79B8','#0B2A48');gr('ice','#FFFFFF','#BFE3F7',.9,.2);
  const mk={acc:C.acc,ice:C.ice,hl:C.hl,bad:C.bad,ok:C.ok,ink:C.ink,foam:C.foam,vio:C.vio,umute:C.umute};
  for(const k in mk){const m=E('marker',{id:'ah-'+k,viewBox:'0 0 10 10',refX:7,refY:5,markerWidth:4.5,markerHeight:4.5,orient:'auto-start-reverse'},d);E('path',{d:'M0,0 L10,5 L0,10 z',fill:mk[k]},m);}
  const s=E('filter',{id:'glow',x:'-30%',y:'-30%',width:'160%',height:'160%'},d);E('feDropShadow',{dx:0,dy:6,stdDeviation:7,'flood-color':'#0B2A48','flood-opacity':.18},s);
}
/* background: sky, sea, wave line; o.berg = [cx, tipTop, width] draws a faint iceberg */
function scene(wl,o={}){
  if(o.iso){WL=600;E('rect',{x:0,y:0,width:1280,height:600,fill:'#F6F3EE'});return;} // isometric preview: plain paper, no water
  WL=wl;
  if(wl>0)E('rect',{x:0,y:0,width:1280,height:wl,fill:'url(#sky)'});
  if(wl<600)E('rect',{x:0,y:wl,width:1280,height:600-wl,fill:'url(#sea)'});
  if(o.berg){const [cx,top,w]=o.berg,h=wl-top;
    E('path',{d:`M${cx-w*.32},${wl} L${cx-w*.12},${top+h*.3} L${cx},${top} L${cx+w*.16},${top+h*.25} L${cx+w*.3},${wl} Z`,fill:'#fff',opacity:.95});
    E('path',{d:`M${cx-w*.32},${wl} L${cx+w*.3},${wl} L${cx+w*.75},${wl+(600-wl)*.3} L${cx+w*.95},${wl+(600-wl)*.7} L${cx+w*.4},${590} L${cx-w*.5},${598} L${cx-w*1.05},${wl+(600-wl)*.6} L${cx-w*.75},${wl+(600-wl)*.2} Z`,fill:'url(#ice)',opacity:o.bergOp??.3});}
  if(wl>0&&wl<600){let d=`M0,${wl}`;for(let x=0;x<1280;x+=80)d+=` q20,-7 40,0 t40,0`;E('path',{d,fill:'none',stroke:'#fff','stroke-width':3,opacity:.75});}
}
/* frosted card; o.hl in new|del|ok|vio outlines it; o.solid fills it with the highlight */
function card(p,x,y,w,h,o={}){
  const u=o.under??U(y+h/2),g=E('g',{},p);const hc=o.hl?HL[o.hl]:null;
  const fill=o.solid?hc:(u?'rgba(255,255,255,.13)':'rgba(255,255,255,.9)');
  g._r=E('rect',{x,y,width:w,height:h,rx:o.r??14,fill,stroke:hc||(u?'rgba(191,227,247,.65)':C.ice),'stroke-width':hc?3:1.6,filter:u||o.flat?'':'url(#glow)'},g);
  return g;
}
/* file tile: card + icon + (mono) name, centred at cx,cy */
function ftile(p,cx,cy,label,o={}){
  const w=o.w||150,h=o.h||44,g=G(p,cx,cy,o.show?1:0),u=o.under??U(cy);
  card(g,-w/2,-h/2,w,h,{...o,under:u,r:o.r??12});
  const col=o.solid?C.hlInk:o.hl?HL[o.hl]:(u?C.umute:C.acc);
  if(o.icon!==null)ico(g,o.icon||'file',-w/2+19,0,o.isz||17,col);
  const want=fs(o.size||15),room=w-(o.icon===null?14:42),need=textW(T(label),1)*(o.mono!==false?1.08:1),fit=Math.max(o.size||15,Math.min(want,room/need));
  txt(g,o.icon===null?0:-w/2+33,0,label,{raw:1,a:o.icon===null?'middle':'start',size:fit,fill:o.solid?C.hlInk:o.hl?HL[o.hl]:(u?C.foam:C.ink),w:o.w800?800:700,mono:o.mono!==false});
  g._w=w;g._h=h;return g;
}
/* round icon badge with a label under it */
function node(p,cx,cy,iconName,label,o={}){
  const r=o.r||40,g=G(p,cx,cy,o.show?1:0),u=o.under??U(cy);const hc=o.hl?HL[o.hl]:null;
  E('circle',{cx:0,cy:0,r,fill:o.solid?(hc||C.acc):(u?'rgba(255,255,255,.14)':'#fff'),stroke:hc||(u?'rgba(191,227,247,.7)':C.ice),'stroke-width':hc?3.5:2,filter:u?'':'url(#glow)'},g);
  const ic=o.solid?'#fff':hc||(u?C.foam:C.acc);
  ico(g,iconName,0,0,o.isz||Math.round(r*1.05),ic,o.sw);
  if(label)txt(g,0,r+(o.ly||22),label,{size:o.ls||18,at:cy+r+22,fill:o.lfill});
  if(o.sub)txt(g,0,r+(o.ly||22)+22,o.sub,{size:14,w:700,dim:1,at:cy+r+44});
  return g;
}
/* pill: kind 'hl' (orange), 'ink' (navy), 'bad', 'ok', 'frost' (default, follows water) */
function pill(p,cx,cy,iconName,label,o={}){
  const h=o.h||42,size=o.size||17,w=Math.max(o.w||0,Math.round(textW(T(label),fs(size))*(o.mono?1.08:1)+(iconName?h+16:30)));
  const g=G(p,cx,cy,o.show?1:0),u=o.under??U(cy),k=o.k||'frost';
  const bg={hl:C.hl,ink:C.ink,bad:C.bad,ok:C.ok,vio:C.vio,acc:C.acc}[k];
  const fg=k==='hl'?C.hlInk:k==='ok'?'#06372A':k==='frost'?(u?C.foam:C.ink):'#fff';
  E('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:h/2,fill:bg||(u?'rgba(255,255,255,.14)':'#fff'),stroke:bg?'none':(u?'rgba(191,227,247,.7)':C.ice),'stroke-width':1.6,filter:(!bg&&!u)?'url(#glow)':''},g);
  let tx=0;if(iconName){ico(g,iconName,-w/2+h/2+4,0,Math.round(h*.48),k==='frost'?(u?C.ice:C.acc):fg);tx=h/2-2;}
  txt(g,tx/2+(iconName?4:0),0,label,{size,fill:fg,w:800,mono:o.mono});
  g._w=w;return g;
}
/* document card with a header (file name) and rows added by docLine */
function doc(p,cx,cy,w,h,name,o={}){
  const g=G(p,cx,cy,o.show?1:0),u=o.under??U(cy);const hc=o.hl?HL[o.hl]:(u?'rgba(159,214,245,.35)':C.acc);
  card(g,-w/2,-h/2,w,h,{...o,under:u});
  E('path',{d:`M${-w/2},${-h/2+38} v-24 a14,14 0 0 1 14,-14 h${w-28} a14,14 0 0 1 14,14 v24 z`,fill:hc},g);
  const fg=o.hl==='new'?C.hlInk:'#fff';
  ico(g,o.icon||'file-text',-w/2+22,-h/2+19,19,fg);
  txt(g,-w/2+40,-h/2+20,name,{a:'start',size:o.nsize||16,fill:fg,w:800,mono:o.mono!==false});
  g._lineY=-h/2+60;g._w=w;g._u=u;return g;
}
function docLine(A,g,label,o={}){
  const y=g._lineY;g._lineY+=o.step||34;
  const r=G(g,0,0,0);
  E('rect',{x:-g._w/2+12,y:y-13,width:g._w-24,height:26,rx:8,fill:o.hl?HL[o.hl]:(g._u?'rgba(255,255,255,.12)':'#EAF4FC'),opacity:o.hl?.25:1},r);
  if(o.icon)ico(r,o.icon,-g._w/2+28,y,15,g._u?C.ice:C.acc);
  txt(r,-g._w/2+(o.icon?44:24),y,label,{a:'start',size:o.size||14,fill:o.hl?(g._u?HL[o.hl]:C.ink):(g._u?C.foam:C.ink),w:700,mono:o.mono});
  return o.now?r:A.fade(r,1,260);
}
/* arrows: colour follows the water at the midpoint unless o.c */
function line(p,d,k,o={}){const c=C[k]||k;return E('path',{d,fill:'none',stroke:c,'stroke-width':o.sw||4,'stroke-linecap':'round','stroke-dasharray':o.dash,'marker-end':o.noarrow?'':`url(#ah-${k})`,opacity:o.op??(o.hide?0:1)},p);}
function arr(p,x1,y1,x2,y2,o={}){const k=o.c||(U((y1+y2)/2)?'ice':'acc');return line(p,`M${x1},${y1} L${x2},${y2}`,k,{hide:1,...o});}
function carr(p,x1,y1,cx,cy,x2,y2,o={}){const k=o.c||(U((y1+y2)/2)?'ice':'acc');return line(p,`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`,k,{hide:1,...o});}
function badge(p,cx,cy,k,iconName,o={}){const g=G(p,cx,cy,0);const r=o.r||16;E('circle',{cx:0,cy:0,r,fill:HL[k]||C[k]||k},g);ico(g,iconName,0,0,r*1.15,k==='new'?C.hlInk:'#fff',2.4);return g;}
function bignum(p,x,y,s,o={}){return txt(p,x,y,s,{size:o.size||60,w:900,a:o.a||'middle',fill:o.fill,at:o.at});}
/* section label at the top-left of a row, e.g. "catalog" */
function rowlab(p,x,y,s,o={}){return txt(p,x,y,s,{a:'start',size:o.size||17,w:900,fill:o.fill||(U(y)?C.umute:C.acc)});}
/* short note in the corner that marks numbers as examples */
function illus(p,s){const at=566;return txt(p,1262,at,s||'illustrative numbers',{a:'end',size:14,w:700,dim:1,op:.9});}
/* wrap text into lines: by words in English, by characters in Chinese */
function wrapLines(s,n){s=T(s);const out=[];if(LANG==='zh'){let ln='';for(const ch of (s.match(/[A-Za-z0-9.$_()\-]+ ?|./g)||[])){if(textW(ln+ch.trim(),1)>n/1.8&&!/^[，、。；：）》”]/.test(ch)){out.push(ln.trim());ln='';}ln+=ch;}if(ln.trim())out.push(ln.trim());}else{let ln='';for(const w of s.split(' ')){if((ln+' '+w).length>n){out.push(ln);ln=w;}else ln=ln?ln+' '+w:w;}out.push(ln);}return out;}
function para(p,x,y,s,n,o={}){wrapLines(s,n).forEach((l,i)=>txt(p,x,y+i*(o.lh||24),l,{a:o.a||'middle',size:o.size||16,w:o.w||700,dim:o.dim,fill:o.fill,at:o.at}));}
const fmt=v=>Math.round(v).toLocaleString('en-US');
/* ---------- animation runner ---------- */
const ABORT={};
let SPEED=1;
/* virtual clock: stops while paused, so every tween and wait freezes in place */
let PAUSED=false,_vt=0,_vl=performance.now();
function vnow(){const n=performance.now();if(!PAUSED)_vt+=n-_vl;_vl=n;return _vt;}
function setPaused(p){vnow();PAUSED=!!p;_vl=performance.now();}
const io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, lin=t=>t, outBack=t=>{const c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
class Run{
  constructor(){this.alive=true;}
  wait(ms){return new Promise((res,rej)=>{const t0=vnow(),d=ms/SPEED;const f=()=>{if(!this.alive)return rej(ABORT);if(vnow()-t0>=d)return res();PAUSED?requestAnimationFrame(f):setTimeout(f,Math.min(50,Math.max(0,d-(vnow()-t0))));};f();});}
  tw(ms,fn,ease=io){return new Promise((res,rej)=>{if(!this.alive)return rej(ABORT);const t0=vnow(),d=Math.max(1,ms/SPEED);const f=()=>{if(!this.alive)return rej(ABORT);const p=Math.max(0,Math.min(1,(vnow()-t0)/d));fn(ease(p));p<1?requestAnimationFrame(f):res();};requestAnimationFrame(f);});}
  to(g,t,ms=500,ease){const s={x:g._x,y:g._y,s:g._s,o:g.style.opacity===''?1:+g.style.opacity};return this.tw(ms,p=>{if(t.x!=null)g._x=s.x+(t.x-s.x)*p;if(t.y!=null)g._y=s.y+(t.y-s.y)*p;if(t.s!=null)g._s=s.s+(t.s-s.s)*p;place(g);if(t.o!=null)g.style.opacity=s.o+(t.o-s.o)*p;},ease);}
  fade(el,o=1,ms=350){const s=el.style.opacity===''?1:+el.style.opacity;return this.tw(ms,p=>el.style.opacity=s+(o-s)*p);}
  attr(el,t,ms=500,ease){const s={};for(const k in t)s[k]=parseFloat(el.getAttribute(k))||0;return this.tw(ms,p=>{for(const k in t)el.setAttribute(k,s[k]+(t[k]-s[k])*p);},ease);}
  count(el,a,b,ms,f=fmt,ease=lin){return this.tw(ms,p=>el.textContent=f(a+(b-a)*p),ease);}
  async draw(path,ms=500){const L=path.getTotalLength(),m=path.getAttribute('marker-end'),da=path.getAttribute('stroke-dasharray');path.removeAttribute('marker-end');path.style.strokeDasharray=L;path.style.strokeDashoffset=L;path.style.opacity=1;path.setAttribute('opacity',1);await this.tw(ms,p=>path.style.strokeDashoffset=L*(1-p));path.style.strokeDasharray=da||'';path.style.strokeDashoffset=0;if(m)path.setAttribute('marker-end',m);}
  async pop(g,ms=420){const s1=g._s||1;g._s=.6*s1;place(g);g.style.opacity=0;await this.tw(ms,p=>{g._s=s1*(.6+.4*p);place(g);g.style.opacity=Math.min(1,p*1.6);},outBack);}
  async pulse(g,s=1.12){const s0=g._s;await this.to(g,{s:s0*s},200);await this.to(g,{s:s0},240);}
  async press(g){ // push a clay block down onto its base
    const b=g._b;if(!b)return this.pulse(g);const top=b._top,y0=+top.getAttribute('y'),dep=(+b._base.getAttribute('y'))-y0;
    await this.tw(140,p=>top.setAttribute('y',y0+dep*.8*p));await this.tw(220,p=>top.setAttribute('y',y0+dep*.8*(1-p)));
  }
  along(g,pts,ms){ // move through a polyline of points
    const seg=[];let L=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d;}
    return this.tw(ms,p=>{let t=p*L,i=0;while(i<seg.length-1&&t>seg[i]){t-=seg[i];i++;}const f=seg[i]?t/seg[i]:0;g._x=pts[i][0]+(pts[i+1][0]-pts[i][0])*f;g._y=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;place(g);});
  }
}
const all=(...ps)=>Promise.all(ps);
const SLIDES=[];
function slide(o){SLIDES.push(o);}
