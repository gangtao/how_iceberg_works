/* ===== Time travel ===== */
/* the same five snapshots on every time-travel slide */
const SNAPS=[['append','Mon 09:00',['f1']],['append','Tue 09:00',['f1','f2']],['overwrite','Wed 09:00',['f2','f3']],['delete','Thu 09:00',['f3']],['append','Fri 09:00',['f3','f4']]];
const SX=[200,430,660,890,1120];
function timeline(p,y,o={}){
  const g=G(p,0,0,o.show?1:0);
  E('line',{x1:140,y1:y,x2:1180,y2:y,stroke:C.ice,'stroke-width':4,'stroke-linecap':'round'},g);
  const dots=SNAPS.map(([op,t],i)=>{const d=G(g,SX[i],y,1);E('circle',{r:17,fill:'#fff',stroke:C.acc,'stroke-width':4},d);txt(d,0,0,String(i+1),{size:15,w:900,fill:C.acc});
    txt(d,0,-36,op,{size:16,w:900,at:y-36});if(!o.noTime)txt(d,0,36,t,{size:14,dim:1,w:700,at:y+36});return d;});
  g._dots=dots;return g;
}
/* the files each snapshot sees, stacked under it */
function stacks(p,y,o={}){
  return SNAPS.map(([op,t,fs],i)=>{const g=G(p,0,0,o.show?1:0);const prev=i?SNAPS[i-1][2]:[];
    fs.forEach((f,j)=>ftile(g,SX[i],y+j*50,`${f}.parquet`,{w:132,h:40,size:13,show:1,hl:!prev.includes(f)?'new':undefined}));return g;});
}

slide({id:'timeline',wl:300,title:'Snapshots: every commit is a table version',
  sub:'Each commit adds a snapshot. Each snapshot is a complete list of the table\'s files at that moment.',
  cap:'Append adds files, overwrite swaps some for others, delete removes some from the list. Files are shared between snapshots: f3 is written once and appears in snapshots 3, 4 and 5.',
  async play(A){
    const tl=timeline(sv,120);const ln=tl.firstChild;tl.style.opacity=1;tl._dots.forEach(d=>d.style.opacity=0);
    ln.style.opacity=0;await A.fade(ln,1,300);
    const st=stacks(sv,380);
    for(let i=0;i<5;i++){await A.pop(tl._dots[i],280);await A.fade(st[i],1,260);}
    const cur=pill(sv,1120,215,'pointer','current',{k:'ink',size:15,h:34});await A.pop(cur);
    const n=G(sv,0,0,0);txt(n,30,340,'files each snapshot sees',{a:'start',size:16,w:900,fill:C.umute});await A.fade(n,1,250);
  }});

slide({id:'timetravel',wl:300,title:'Time travel: query an old snapshot',
  sub:'Point the query at an older snapshot, by id or by time, and read the files it lists.',
  cap:'VERSION AS OF picks a snapshot by id. TIMESTAMP AS OF picks the last snapshot committed at or before that time. Nothing is copied or restored: the old manifest list is simply read again. (Real snapshot ids are long numbers; 2 stands in for one here.)',
  async play(A){
    const tl=timeline(sv,120,{show:1});const st=stacks(sv,380,{show:1});st.forEach(s=>s.style.opacity=.3);
    const ring=G(sv,SX[4],120,0);E('circle',{r:27,fill:'none',stroke:C.hl,'stroke-width':5},ring);
    await A.pop(ring);st[4].style.opacity=1;
    const q1=pill(sv,400,220,'search','FOR VERSION AS OF 2',{k:'ink',mono:1,size:16});await A.pop(q1);
    await all(A.to(ring,{x:SX[1]},700),A.fade(st[4],.3,400));await A.fade(st[1],1,300);await A.pulse(st[1],1.06);
    await A.wait(700);
    await A.fade(q1,0,250);
    const q2=pill(sv,880,220,'search',"FOR TIMESTAMP AS OF 'Wed 12:00'",{k:'ink',mono:1,size:16});await A.pop(q2);
    const mark=G(sv,0,0,0);E('line',{x1:729,y1:90,x2:729,y2:150,stroke:C.hl,'stroke-width':3,'stroke-dasharray':'5 5'},mark);txt(mark,737,76,'Wed 12:00',{a:'start',size:13,fill:'#C77800'});
    await A.fade(mark,1,300);
    await all(A.to(ring,{x:SX[2]},700),A.fade(st[1],.3,400));await A.fade(st[2],1,300);await A.pulse(st[2],1.06);
    const n=pill(sv,660,555,null,'snapshot 3: last commit before Wed 12:00',{size:15,h:36});await A.pop(n);
  }});

slide({id:'branches',wl:360,title:'Rollback, tags and branches',
  sub:'Snapshots are cheap to keep, so you can name them, move back to them, or write beside them.',
  cap:'A tag keeps a snapshot by name. Rollback moves main back to an older snapshot; nothing is deleted. A branch takes writes off to the side: write, audit, then publish by moving main to the branch (write-audit-publish).',
  async play(A){
    const tl=timeline(sv,110,{show:1,noTime:1});
    const ref=(x,y,label,k)=>pill(sv,x,y,k==='hl'?'git-branch':k==='vio'?'tag':'git-commit-horizontal',label,{k,size:15,h:34});
    const main=ref(SX[4],175,'main','ink');await A.pop(main);
    const tag=ref(SX[1],175,'tag: q4-report','vio');await A.pop(tag);
    await A.wait(400);
    const rb=pill(sv,1000,240,'rotate-ccw','rollback to 3',{size:15,h:36});await A.pop(rb);
    await A.to(main,{x:SX[2]},800);
    await all(A.fade(tl._dots[3],.35,300),A.fade(tl._dots[4],.35,300));
    const kept=G(sv,0,0,0);txt(kept,1005,150,'4 and 5 still stored',{size:14,dim:1});await A.fade(kept,1,250);
    await A.wait(500);await A.fade(rb,0,200);
    // branch from 3
    const bl=line(sv,`M${SX[2]},128 C${SX[2]},270 ${SX[2]+60},285 ${SX[2]+220},285`,'hl',{hide:1,sw:4,noarrow:1});await A.draw(bl,400);
    const s6=G(sv,SX[2]+240,285,0);E('circle',{r:17,fill:'#fff',stroke:C.hl,'stroke-width':4},s6);txt(s6,0,0,'6',{size:15,w:900,fill:'#C77800'});await A.pop(s6);
    const br=ref(SX[2]+240,330,'branch: audit','hl');await A.pop(br);
    const ck=pill(sv,SX[2]+470,285,'list-checks','checks pass',{k:'ok',size:15,h:34});await A.pop(ck);
    await A.wait(400);
    await A.to(main,{x:SX[2]+240,y:240},800);
    const pub=pill(sv,SX[2]+470,235,'check','publish: main → 6',{size:15,h:34});await A.pop(pub);
    const sb=seabed(sv,470,8,{label:'all refs share the same data files'});await A.fade(sb,1,400);
  }});

slide({id:'expire',wl:300,title:'Expiring snapshots',
  sub:'Old snapshots cost storage. Expiring them deletes the files that no snapshot needs anymore.',
  cap:'Expiring snapshots 1 and 2 deletes f1, which only they used. f2 survives because snapshot 3 still lists it. After this, time travel reaches back to snapshot 3 only.',
  async play(A){
    const tl=timeline(sv,120,{show:1});const st=stacks(sv,380,{show:1});
    const q=pill(sv,400,220,'trash-2',"expire_snapshots(older_than => 'Wed')",{k:'ink',mono:1,size:15});await A.pop(q);
    await A.wait(300);
    const xs=[0,1].map(i=>badge(sv,SX[i]+32,110,'del','x',{r:13}));
    for(const x of xs) await A.pop(x,220);
    await all(A.fade(tl._dots[0],.25,400),A.fade(tl._dots[1],.25,400),A.fade(st[0],.25,400),A.fade(st[1],.25,400));
    // f1 is gone for good, f2 is kept by snapshot 3
    const del=pill(sv,SX[0]+20,560,'trash-2','f1 deleted',{k:'bad',size:14,h:32});await A.pop(del);
    const kp=pill(sv,SX[1]+20,560,'link','f2 kept: used by 3',{size:14,h:32});await A.pop(kp);
    const win=G(sv,0,0,0);E('rect',{x:SX[2]-40,y:196,width:SX[4]-SX[2]+80,height:10,rx:5,fill:C.ok,opacity:.8},win);txt(win,(SX[2]+SX[4])/2,226,'time travel window: snapshots 3 to 5',{size:15,fill:'#13795B'});
    await A.fade(win,1,350);
  }});

/* ===== Evolution ===== */
slide({id:'schema',wl:330,title:'Schema evolution: columns have ids',
  sub:'Iceberg tracks each column by a numeric id, not by its name or position.',
  cap:'Rename, add, drop, reorder and widen types are metadata-only changes. Old files are read by column id: a renamed column is still found, and a column added later reads as null in old files. No data file is rewritten.',
  async play(A){
    const cols=[['1','ts','timestamp'],['2','user','string'],['3','amount','decimal']];
    const t=tbl(sv,90,40,[80,200,180],['id','name','type'],cols.concat([['4','country','string']]),{rh:52,fs:16});
    t.rows[3].style.opacity=0;await A.fade(t.g,1,300);for(const r of t.rows.slice(0,3)) await A.fade(r,1,200);
    // old file in the water
    const fileCard=(x,ids,name,hl)=>{const g=G(sv,0,0,0);card(g,x-170,400,340,140,{hl});txt(g,x,425,name,{size:15,mono:1,fill:hl?C.hl:undefined});
      ids.forEach((id,i)=>{const cx=x-110+i*110;E('rect',{x:cx-45,y:448,width:90,height:72,rx:10,fill:'rgba(159,214,245,.28)'},g);txt(g,cx,472,'id '+id,{size:15,mono:1});txt(g,cx,500,'column',{size:12,dim:1});});return g;};
    const f1=fileCard(330,['1','2','3'],'f1.parquet (old)');await A.fade(f1,1,300);
    const ops=[['pencil','RENAME user → user_id'],['plus','ADD country'],['minus','DROP amount']];
    const op=ops.map(([ic,s],i)=>pill(sv,900,80+i*62,ic,s,{k:'ink',mono:1,size:15}));
    // rename
    await A.pop(op[0]);
    const nm=t.rows[1].querySelectorAll('text')[1];await A.fade(nm,0,150);nm.textContent='user_id';nm.setAttribute('fill','#C77800');await A.fade(nm,1,200);
    const l1=carr(sv,t.cx[0],t.rows[1]._y+20,240,400,330,446,{c:'hl',sw:3});await A.draw(l1,400);
    const f2=pill(sv,560,370,'check','id 2 still found',{k:'ok',size:14,h:32});await A.pop(f2);
    // add
    await A.pop(op[1]);await A.fade(t.rows[3],1,250);t.rows[3].querySelectorAll('text').forEach(x=>x.setAttribute('fill','#C77800'));
    const nf=fileCard(890,['1','2','4'],'f9.parquet (new)','new');await A.fade(nf,1,300);
    const nl=pill(sv,330,565,null,'id 4 missing → reads as null',{size:14,h:32});await A.pop(nl);
    // drop
    await A.pop(op[2]);
    const st=E('line',{x1:100,y1:t.rows[2]._y,x2:540,y2:t.rows[2]._y,stroke:C.bad,'stroke-width':4,'stroke-linecap':'round',opacity:0});await A.fade(st,1,250);await A.fade(t.rows[2],.4,250);
    const n=G(sv,0,0,0);bignum(n,1150,300,'0',{size:50,at:300});txt(n,1150,240,'files rewritten',{size:15,dim:1});await A.fade(n,1,300);
  }});

slide({id:'hidden',wl:380,title:'Hidden partitioning',
  sub:'Partition by a transform of a column. Queries filter on the column itself.',
  cap:'In a Hive-style table the partition is an extra column (dt) that writers must fill and readers must remember to filter on. Iceberg derives partition values from ts with a transform, so a plain filter on ts already skips the other days.',
  async play(A){
    const L=G(sv,0,0,0),R=G(sv,0,0,0);card(L,50,26,570,330);card(R,660,26,570,330);
    txt(L,90,62,'Hive style',{a:'start',size:22,w:900});ico(R,'logo-iceberg',700,62,34);txt(R,728,62,'Iceberg',{a:'start',size:22,w:900});
    const chips=(p,x0,arr2)=>arr2.map(([s,k],i)=>pill(p,x0+i*112,120,null,s,{mono:1,size:15,h:36,w:100,k,show:1}));
    chips(L,140,[['ts'],['user'],['amount'],['dt','hl']]);chips(R,750,[['ts'],['user'],['amount']]);
    txt(L,474,160,'extra column you must fill',{size:13,fill:'#C77800'});
    const hp=pill(R,1100,120,'grid-3x3','day(ts)',{mono:1,size:15,h:36,show:1});hp.querySelector('rect').setAttribute('stroke-dasharray','5 5');hp.querySelector('rect').setAttribute('stroke',C.acc);
    txt(R,1100,160,'hidden partition',{size:13,dim:1});
    await A.fade(L,1,300);await A.fade(R,1,300);
    const q='WHERE ts >= \'2026-12-01\'';
    const ql=pill(sv,335,215,'search',q,{k:'ink',mono:1,size:15}),qr=pill(sv,945,215,'search',q,{k:'ink',mono:1,size:15});
    await all(A.pop(ql),A.pop(qr));
    const bl=pill(sv,335,275,'triangle-alert','scans every partition',{k:'bad',size:15,h:36});await A.pop(bl);
    const bf=G(sv,0,0,0);txt(bf,335,320,"needs:  AND dt >= '2026-12-01'",{size:15,mono:1,fill:'#B94A41'});await A.fade(bf,1,250);
    const br=pill(sv,945,275,'circle-check','reads only Dec 1 to today',{k:'ok',size:15,h:36});await A.pop(br);
    const brn=G(sv,0,0,0);txt(brn,945,320,'partition values come from ts',{size:15,dim:1});await A.fade(brn,1,250);
    const tf=G(sv,0,0,0);txt(tf,30,420,'transforms',{a:'start',size:17,w:900,fill:C.umute});
    [['identity','identity(region)'],['time','year / month / day / hour (ts)'],['bucket','bucket(16, user_id)'],['truncate','truncate(4, sku)']].forEach(([a,b],i)=>pill(tf,[190,505,850,1110][i],480,null,b,{mono:1,size:14,h:38,show:1}));
    await A.fade(tf,1,400);
  }});

slide({id:'partevo',wl:280,title:'Partition evolution: change the layout, keep the data',
  sub:'Switch from monthly to daily partitions. Old files keep the old layout; new files use the new one.',
  cap:'The metadata keeps every partition spec, and each data file records the spec it was written with. A query spanning both is planned per spec, so nothing is rewritten when the layout changes.',
  async play(A){
    const md=doc(sv,300,120,380,150,'metadata.json',{icon:'file-json'});await A.pop(md);
    await docLine(A,md,'spec 0: month(ts)',{mono:1,size:15,icon:'grid-3x3',step:44});
    const alt=pill(sv,860,80,'square-pen','REPLACE PARTITION FIELD month(ts) WITH day(ts)',{k:'ink',mono:1,size:14});await A.pop(alt);
    await docLine(A,md,'spec 1: day(ts)   ← new',{mono:1,size:15,icon:'grid-3x3',hl:'new',step:44});
    const lab=G(sv,0,0,0);txt(lab,30,320,'old files: one per month (spec 0)',{a:'start',size:16,w:900,fill:C.umute});txt(lab,690,320,'new files: one per day (spec 1)',{a:'start',size:16,w:900,fill:C.hl});await A.fade(lab,1,250);
    const mo=['2026-09','2026-10','2026-11'].map((m,i)=>ftile(sv,120+i*185,390,m,{w:170,h:70,icon:'calendar',size:16}));
    for(const m of mo) await A.pop(m,220);
    const dy=[1,2,3,4,5,6].map((d,i)=>ftile(sv,720+i*88,390,'12-0'+d,{w:80,h:56,icon:null,size:14,hl:'new'}));
    for(const d of dy) A.pop(d,180);
    await A.wait(500);
    const q=pill(sv,640,470,'search',"WHERE ts BETWEEN '2026-11-20' AND '2026-12-03'",{k:'ink',mono:1,size:15,under:false});await A.pop(q);
    await all(A.fade(mo[0],.3,300),A.fade(mo[1],.3,300),A.fade(dy[3],.3,300),A.fade(dy[4],.3,300),A.fade(dy[5],.3,300));
    await all(A.pulse(mo[2],1.08),A.pulse(dy[0]),A.pulse(dy[1]),A.pulse(dy[2]));
    const n=G(sv,0,0,0);txt(n,330,545,'1 month file (spec 0)  +  3 day files (spec 1)',{size:16,w:800});txt(n,1000,545,'0 files rewritten',{size:18,w:900});
    await A.fade(n,1,300);
  }});
