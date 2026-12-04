/* ===== Deletes ===== */
/* horizontal meter: label, fill 0..1, colour */
function meter(p,x,y,label,frac,k,o={}){const g=G(p,0,0,o.show?1:0),w=o.w||220;
  txt(g,x,y-20,label,{a:'start',size:15,w:800,dim:1});
  E('rect',{x,y:y-8,width:w,height:16,rx:8,fill:U(y)?'rgba(255,255,255,.15)':'#E2EEF7'},g);
  g._bar=E('rect',{x,y:y-8,width:0,height:16,rx:8,fill:C[k]||k},g);g._w=w;g._f=frac;return g;}
async function fillMeter(A,m,ms=700){A.fade(m,1,200);await A.tw(ms,p=>m._bar.setAttribute('width',m._w*m._f*p));}
/* a data file drawn as row stripes; returns {g, rows[]} */
function rowsFile(p,x,y,w,h,name,n,o={}){const g=G(p,0,0,o.show?1:0);card(g,x,y,w,h,{hl:o.hl});txt(g,x+w/2,y+22,name,{size:15,mono:1,fill:o.hl?C.hl:undefined});
  const rows=[];const rh=(h-56)/n;for(let i=0;i<n;i++)rows.push(E('rect',{x:x+16,y:y+44+i*rh,width:w-32,height:rh-3,rx:3,fill:'rgba(191,227,247,.35)'},g));return {g,rows};}
const DEL='DELETE FROM events WHERE id = 42';

slide({id:'cow',wl:230,title:'Deletes, way 1: copy-on-write',
  sub:'To delete one row, write a new copy of its file without that row.',
  cap:'Copy-on-write keeps reads simple and fast: every file is clean. The price is paid at write time, since changing one row rewrites a whole file. It suits rare, large batch updates.',
  async play(A){
    const q=pill(sv,330,80,'trash-2',DEL,{k:'ink',mono:1,size:15});await A.pop(q);
    const wm=meter(sv,820,70,'write cost',.9,'bad'),rm=meter(sv,820,140,'read cost',.15,'ok');
    const f=rowsFile(sv,140,280,380,270,'f8.parquet',16);await A.fade(f.g,1,300);
    f.rows[6].setAttribute('fill',C.bad);await A.pulse(f.g,1.02);
    const a=arr(sv,540,415,720,415,{c:'hl'});await A.draw(a,350);
    const n=rowsFile(sv,740,280,380,270,"f8'.parquet  (new)",15,{hl:'new'});
    const cnt=G(sv,0,0,0);const c=bignum(cnt,630,350,'0',{size:28,fill:C.hl});txt(cnt,630,380,'rows copied',{size:14,fill:C.umute});
    await A.fade(cnt,1,200);
    n.rows.forEach(r=>r.style.opacity=0);await A.fade(n.g,1,250);
    await all(A.count(c,0,999999,1400),...n.rows.map((r,i)=>A.wait(i*80).then(()=>A.fade(r,1,150))));
    await A.fade(f.g,.35,300);
    await fillMeter(A,wm);await fillMeter(A,rm);
  }});

slide({id:'mor',wl:230,title:'Deletes, way 2: merge-on-read',
  sub:'Leave the data file alone. Write a small delete file, and let readers skip the deleted rows.',
  cap:'A position delete names a file and a row number, so the writer must find the row first. An equality delete just says "id = 42", which is cheap to write (handy for streaming upserts) but makes every reader compare rows. Both are merged away later by compaction.',
  async play(A){
    const q=pill(sv,330,80,'trash-2',DEL,{k:'ink',mono:1,size:15});await A.pop(q);
    const wm=meter(sv,820,70,'write cost',.2,'ok'),rm=meter(sv,820,140,'read cost',.55,'hl');
    const f=rowsFile(sv,80,280,300,270,'f8.parquet',16);await A.fade(f.g,1,300);
    const pd=doc(sv,630,340,360,100,'position delete',{hl:'new',mono:false,icon:'file-minus',show:0});await A.pop(pd);
    await docLine(A,pd,'f8.parquet, row 41',{mono:1,size:14});
    const ed=doc(sv,630,490,360,100,'equality delete',{hl:'vio',mono:false,icon:'file-minus'});await A.pop(ed);
    await docLine(A,ed,'id = 42',{mono:1,size:14});
    const rd=node(sv,1080,410,'eye','reader',{r:40,sub:'merges while reading'});await A.pop(rd);
    const l1=arr(sv,385,400,1030,410,{sw:3}),l2=arr(sv,815,340,1040,395,{c:'hl',sw:3}),l3=arr(sv,815,490,1040,428,{c:'vio',sw:3});
    await all(A.draw(l1,400),A.draw(l2,400),A.draw(l3,400));
    f.rows[6].setAttribute('fill',C.bad);f.rows[6].style.opacity=.5;
    const sk=pill(sv,1080,525,'eye','row 42 skipped',{size:14,h:32});await A.pop(sk);
    await fillMeter(A,wm);await fillMeter(A,rm);
  }});

slide({id:'dv',wl:230,title:'Deletes, way 3: deletion vectors (format v3)',
  sub:'One compact bitmap per data file marks its deleted rows. All bitmaps live together in a Puffin file.',
  cap:'Deletion vectors keep merge-on-read cheap to write and make it cheap to read: a reader loads one small bitmap per file instead of scanning delete files. In format v3 they replace position delete files.',
  async play(A){
    const v=pill(sv,200,80,'sparkles','format v3',{k:'hl',size:16});await A.pop(v);
    const q=pill(sv,520,80,'trash-2','DELETE … WHERE …',{k:'ink',mono:1,size:15});await A.pop(q);
    const wm=meter(sv,820,70,'write cost',.2,'ok'),rm=meter(sv,820,140,'read cost',.25,'ok');
    const files=['f7.parquet','f8.parquet','f9.parquet'].map((s,i)=>ftile(sv,170,320+i*85,s,{w:170}));
    for(const f of files) await A.pop(f,220);
    const pf=G(sv,0,0,0);card(pf,330,268,520,280,{hl:'new'});ico(pf,'file-stack',360,294,20,C.hl);txt(pf,380,294,'deletes.puffin',{a:'start',size:15,mono:1,fill:C.hl});
    await A.fade(pf,1,300);
    const marks=[[3,11],[0,7,15,16],[9]];
    for(let i=0;i<3;i++){const g=G(sv,0,0,0);for(let b=0;b<20;b++)E('rect',{x:360+b*23,y:308+i*85,width:18,height:24,rx:4,fill:marks[i].includes(b)?C.bad:'rgba(191,227,247,.35)'},g);
      const l=arr(sv,258,320+i*85,350,320+i*85,{sw:2.5,noarrow:1});A.draw(l,200);await A.fade(g,1,300);}
    const rd=node(sv,1060,405,'eye','reader',{r:40,sub:'one bitmap per file'});await A.pop(rd);
    await A.draw(arr(sv,858,405,1012,405),350);
    await fillMeter(A,wm);await fillMeter(A,rm);
  }});

slide({id:'choose',wl:540,title:'Choosing a delete strategy',
  sub:'Pay at write time or at read time. Compaction moves the cost back off the reads.',
  cap:'Copy-on-write for rare, large updates that are read a lot. Merge-on-read for frequent small changes and streaming upserts, with regular compaction. On format v3 tables, deletion vectors are the default way to do merge-on-read.',
  async play(A){
    const ox=200,oy=470,W=760,H=380;
    const ax=G(sv,0,0,0);E('line',{x1:ox,y1:oy,x2:ox+W,y2:oy,stroke:C.ink,'stroke-width':3},ax);E('line',{x1:ox,y1:oy,x2:ox,y2:oy-H,stroke:C.ink,'stroke-width':3},ax);
    txt(ax,ox+W/2,oy+34,'write cost →',{size:16,dim:1});const yl=txt(ax,ox-40,oy-H/2,'read cost →',{size:16,dim:1});yl.setAttribute('transform',`rotate(-90 ${ox-40} ${oy-H/2})`);
    txt(ax,ox+10,oy+16,'low',{a:'start',size:13,dim:1});txt(ax,ox+W,oy+16,'high',{a:'end',size:13,dim:1});
    await A.fade(ax,1,350);
    const P=[[.85,.12,'copy-on-write','bad'],[.32,.5,'position deletes','hl'],[.12,.85,'equality deletes','vio'],[.18,.25,'deletion vectors (v3)','ok']];
    for(const [x,y,l,k] of P){const g=G(sv,ox+x*W,oy-y*H,0);E('circle',{r:16,fill:C[k]||HL[k],stroke:'#fff','stroke-width':3},g);txt(g,24,0,l,{a:'start',size:17,w:900});await A.pop(g,300);}
    const cp=arr(sv,ox+.5*W,oy-.45*H,ox+.5*W,oy-.16*H,{c:'acc',dash:'6 8',sw:3});await A.draw(cp,400);
    const t=pill(sv,ox+.5*W,oy-.08*H,'combine','after compaction',{size:14,h:32});await A.pop(t);
    illus(sv,'rough guide, not a benchmark');
  }});
