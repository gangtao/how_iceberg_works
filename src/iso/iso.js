/* Isometric stack preview. Same engine and text as the main deck; four slides redrawn as a stack of slabs,
   one slab per layer, one cube per file. Built into iso.html by tools/build.py. */
const ISO={P:{k:['#4A5874','#36415A','#2A3348'],e:['#B49CEB','#8F74D4','#7458B8'],b:['#F6B26B','#DD914A','#C27A36'],c:['#6CCDB8','#45AE97','#2E8F7A'],a:['#7FA6F3','#5B85DA','#4069BC']},
  W:['#FFFFFF','#E4E0D8','#D2CCC1'],O:['#FFD08A','#F2A54A','#D98A2E'],INK:'#2A3348',MUTE:'#7A7468',
  L:[['catalog','k',40,30,58],['metadata file','e',60,34,146],['manifest list','b',76,38,240],['manifests','c',118,46,342],['data files','a',180,52,458]]};
const isoPts=(cx,cy,a)=>a.map(([x,y,z=0])=>`${cx+(x-y)*.866},${cy+(x+y)*.5-z}`).join(' ');
function isoSlab(p,cx,cy,w,d,col,h=18){
  E('polygon',{points:isoPts(cx,cy,[[-w,-d],[w,-d],[w,d],[-w,d]]),fill:col[0]},p);
  E('polygon',{points:isoPts(cx,cy,[[-w,d,0],[w,d,0],[w,d,-h],[-w,d,-h]]),fill:col[1]},p);
  E('polygon',{points:isoPts(cx,cy,[[w,-d,0],[w,d,0],[w,d,-h],[w,-d,-h]]),fill:col[2]},p);}
function isoCube(p,s,col){const t=s*1.6;
  E('polygon',{points:isoPts(0,0,[[-s,-s,t],[s,-s,t],[s,s,t],[-s,s,t]]),fill:col[0]},p);
  E('polygon',{points:isoPts(0,0,[[-s,s,0],[s,s,0],[s,s,t],[-s,s,t]]),fill:col[1]},p);
  E('polygon',{points:isoPts(0,0,[[s,-s,0],[s,s,0],[s,s,t],[s,-s,t]]),fill:col[2]},p);}
/* the whole stack, every level hidden; lower levels are drawn first so upper slabs sit in front */
function isoStack(cx){
  const st={cx,lv:[],cube:{}};
  const put=(id,i,x,y,isNew)=>{const px=cx+(x-y)*.866,py=ISO.L[i][4]+(x+y)*.5;const g=G(st.lv[i],px,py,isNew?0:1);isoCube(g,13,isNew?ISO.O:ISO.W);st.cube[id]={g,x:px,y:py-10};};
  for(let i=4;i>=0;i--){const [name,k,w,d,cy]=ISO.L[i];const g=G(sv,0,0,0);st.lv[i]=g;isoSlab(g,cx,cy,w,d,ISO.P[k]);
    txt(g,cx+(w+d)*.866+24,cy+(w-d)*.5+2,name,{a:'start',size:21,w:900,fill:ISO.P[k][2]});}
  put('cat',0,0,6);put('v3',1,-28,14);put('nv',1,30,14,1);put('s3',2,-34,16);put('ns',2,38,16,1);
  put('m1',3,-74,20);put('m2',3,-12,20);put('nm',3,68,20,1);
  [-140,-86,-32,22,76,130].forEach((x,j)=>put('f'+(j+1),4,x,0));put('nf',4,104,36,1);
  st.link=(a,b,o={})=>{const A=st.cube[a],B=st.cube[b];return E('path',{d:`M${A.x},${A.y+6} L${B.x},${B.y-12}`,fill:'none',stroke:o.c||ISO.P.k[1],'stroke-width':o.sw||3,'stroke-linecap':'round','stroke-dasharray':o.dash,opacity:0});};
  return st;}
const isoOf=id=>SLIDES.find(s=>s.id===id);
const isoStep=(x,y,n,label)=>{const g=G(sv,x,y,0);E('circle',{cx:0,cy:0,r:17,fill:ISO.P.a[2]},g);txt(g,0,1,String(n),{size:17,w:900,fill:'#fff'});txt(g,32,1,label,{a:'start',size:20,w:800,fill:ISO.INK});return g;};

slide({id:'iso-cover',iso:1,nohead:1,cap:isoOf('cover').cap,title:isoOf('cover').title,
  async play(A){
    const lg=G(sv,0,0,0);ico(lg,'logo-iceberg',84,92,84);
    const t=G(sv,0,0,0);txt(t,144,76,'How Apache Iceberg Works',{a:'start',size:42,w:900,fill:ISO.INK});txt(t,146,120,'tables on object storage, one moving picture at a time',{a:'start',size:19,w:700,fill:ISO.MUTE});
    await A.fade(lg,1,400);await A.fade(t,1,400);
    const st=isoStack(880);
    for(let i=0;i<5;i++)await A.fade(st.lv[i],1,320);
    const tag=pill(sv,250,520,'layers','Isometric stack preview',{k:'hl',size:17});await A.pop(tag);
  }});

slide({id:'iso-layers',iso:1,title:isoOf('layers').title,sub:isoOf('layers').sub,cap:isoOf('layers').cap,
  async play(A){
    const st=isoStack(620);
    const L=[[],[['cat','v3']],[['v3','s3']],[['s3','m1'],['s3','m2']],[['m1','f1'],['m1','f2'],['m1','f3'],['m2','f4'],['m2','f5'],['m2','f6']]];
    for(let i=0;i<5;i++){await A.fade(st.lv[i],1,380);const ls=L[i].map(([a,b])=>st.link(a,b,{sw:i===4?2.2:3}));await all(...ls.map(l=>A.draw(l,280)));await A.wait(250);}
    const f=G(sv,0,0,0);txt(f,60,455,'1 → many',{a:'start',size:54,w:900,fill:ISO.P.a[2]});txt(f,62,500,'one pointer fans out to every file',{a:'start',size:18,w:800,fill:ISO.MUTE});
    await A.fade(f,1,400);
  }});

slide({id:'iso-read',iso:1,title:isoOf('readpath').title,sub:isoOf('readpath').sub,cap:isoOf('readpath').cap,
  async play(A){
    const q=pill(sv,220,50,'search',"SELECT … WHERE ts = '12-03'",{k:'ink',mono:1,size:15});await A.pop(q);
    const st=isoStack(800);await all(...st.lv.map(g=>A.fade(g,1,400)));
    const base=[['cat','v3'],['v3','s3'],['s3','m1'],['s3','m2'],['m1','f1'],['m1','f2'],['m1','f3'],['m2','f4'],['m2','f5'],['m2','f6']].map(([a,b])=>{const l=st.link(a,b,{sw:2,c:'#B9B2A6'});l.setAttribute('opacity',.9);return l;});
    const path=['cat','v3','s3','m2','f5'],lab=['catalog','metadata','manifest list','manifest','data file'];
    const c0=st.cube.cat,dot=G(sv,c0.x,c0.y-8,0);E('circle',{r:11,fill:ISO.O[1],stroke:'#fff','stroke-width':3},dot);
    for(let i=0;i<5;i++){const c=st.cube[path[i]];
      if(i){const l=st.link(path[i-1],path[i],{c:ISO.O[1],sw:4.5});A.draw(l,420);await A.to(dot,{x:c.x,y:c.y-8},420);}else await A.fade(dot,1,250);
      if(i===3)A.fade(st.cube.m1.g,.3,300);
      if(i===4)['f1','f2','f3','f4','f6'].forEach(k=>A.fade(st.cube[k].g,.3,300));
      await A.pop(isoStep(70,125+i*56,i+1,lab[i]),260);await A.wait(350);}
    const r=G(sv,0,0,0);txt(r,110,470,'0',{size:58,w:900,fill:ISO.P.a[2]});txt(r,110,516,'folder listings',{size:17,w:800,fill:ISO.MUTE});
    txt(r,330,470,'3',{size:58,w:900,fill:ISO.P.a[2]});txt(r,330,516,'small metadata files read',{size:17,w:800,fill:ISO.MUTE});
    await A.fade(r,1,350);
  }});

slide({id:'iso-commit',iso:1,title:isoOf('commit').title,sub:isoOf('commit').sub,cap:isoOf('commit').cap,
  async play(A){
    const st=isoStack(800);await all(...st.lv.map(g=>A.fade(g,1,400)));
    const base=[['cat','v3'],['v3','s3'],['s3','m1'],['s3','m2'],['m1','f1'],['m1','f2'],['m1','f3'],['m2','f4'],['m2','f5'],['m2','f6']].map(([a,b])=>{const l=st.link(a,b,{sw:2.2});l.setAttribute('opacity',.85);return l;});
    const rd=pill(sv,180,50,'eye','readers see v3',{size:15,h:36});await A.pop(rd);
    const steps=['write data files','write a manifest','write a manifest list','write metadata v4','swap the pointer'];
    const on=async i=>{const p=pill(sv,200,140+i*60,null,`${i+1}  ${steps[i]}`,{w:300,size:16,h:44});await A.pop(p,260);};
    const hl=(a,b,o)=>A.draw(st.link(a,b,{c:ISO.O[1],sw:3.5,...o}),300);
    await on(0);await A.fade(st.cube.nf.g,1,10);await A.pulse(st.cube.nf.g,1.25);await A.wait(600);
    await on(1);await A.fade(st.cube.nm.g,1,10);await A.pulse(st.cube.nm.g,1.25);await hl('nm','nf');await A.wait(600);
    await on(2);await A.fade(st.cube.ns.g,1,10);await A.pulse(st.cube.ns.g,1.25);await all(hl('ns','nm'),hl('ns','m1',{dash:'5 7',sw:2.5}),hl('ns','m2',{dash:'5 7',sw:2.5}));await A.wait(600);
    await on(3);await A.fade(st.cube.nv.g,1,10);await A.pulse(st.cube.nv.g,1.25);await hl('nv','ns');await A.wait(800);
    await on(4);await A.fade(base[0],0,250);await hl('cat','nv',{sw:5});await A.pulse(st.cube.cat.g,1.25);
    const t=rd.querySelector('text');await A.fade(rd,0,150);t.textContent='readers see v4';await A.fade(rd,1,200);
    const c=st.cube.nv;const ok=badge(sv,c.x+26,c.y-22,'ok','check',{r:13});await A.pop(ok);
  }});

(()=>{const keep=SLIDES.filter(s=>s.iso);SLIDES.length=0;keep.forEach(s=>{s.group='Preview';SLIDES.push(s);});})();
