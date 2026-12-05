/* ===== deck helpers ===== */
/* frosted table: ws = column widths; returns rows (hidden until faded in) and column centres */
function tbl(p,x,y,ws,head,rows,o={}){
  const rh=o.rh||50,W=ws.reduce((a,b)=>a+b,0),H=rh*(rows.length+1)+8,g=G(p,0,0,o.show?1:0),u=U(y+H/2);
  card(g,x,y,W,H,{under:u});
  const cx=[];let acc=x;ws.forEach(w=>{cx.push(acc+w/2);acc+=w;});
  head.forEach((h,i)=>txt(g,cx[i],y+rh/2+2,h,{size:o.hs||15,w:900,fill:u?C.ice:C.acc}));
  E('line',{x1:x+12,y1:y+rh,x2:x+W-12,y2:y+rh,stroke:u?'rgba(191,227,247,.5)':C.ice,'stroke-width':1.5},g);
  const rs=rows.map((r,j)=>{const rg=G(g,0,0,o.rowsShown?1:0),yy=y+rh*(j+1)+4;
    E('rect',{x:x+8,y:yy+3,width:W-16,height:rh-6,rx:9,fill:u?'rgba(255,255,255,.08)':(j%2?'#F4F9FD':'#EAF4FC')},rg);
    r.forEach((c,i)=>txt(rg,cx[i],yy+rh/2,c,{size:o.fs||15,w:700,mono:o.mono!==false,fill:u?C.foam:C.ink}));rg._y=yy+rh/2;return rg;});
  return {g,rows:rs,cx,H,W,x,y};
}
/* a faint row of data files under the water, as a reminder of what sits below */
function seabed(p,y,n=8,o={}){const g=G(p,0,0,0);const w=o.w||132,gap=o.gap||10,x0=640-(n*w+(n-1)*gap)/2+w/2;
  for(let i=0;i<n;i++)ftile(g,x0+i*(w+gap),y,`f${i+1}.parquet`,{w,h:38,size:13,show:1,isz:17});
  if(o.label)rowlab(g,30,y-40,o.label);return g;}

/* ===== cover ===== */
slide({id:'cover',nohead:1,wl:360,berg:[640,175,260],title:'How Apache Iceberg Works',
  sub:'An open table format: how a pile of files in object storage becomes a reliable table.',
  cap:'Like an iceberg, the part you see is small: a small amount of metadata on top of a huge mass of data files. The rest of the deck shows how that small top part runs the whole table. Press → to start.',
  async play(A){
    const lg=G(sv,0,0,0);ico(lg,'logo-iceberg',78,78,84);
    const t=G(sv,0,0,0);txt(t,138,62,'How Apache Iceberg Works',{a:'start',size:42,w:900});txt(t,140,106,'tables on object storage, one moving picture at a time',{a:'start',size:19,dim:1,w:700});
    await A.fade(lg,1,400);await A.fade(t,1,400);
    const eng=['logo-spark','logo-trino','logo-flink','logo-snowflake'];
    const es=eng.map((ic,i)=>node(sv,150+i*110,260,ic,null,{r:34,isz:40}));
    for(const e of es) await A.pop(e,240);
    const ls=es.map((e,i)=>carr(sv,150+i*110+28,244,430,150,600,200,{dash:'3 9',sw:3,noarrow:1}));
    await all(...ls.map(l=>A.draw(l,500)));
    const top=G(sv,0,0,0);txt(top,790,250,'metadata',{a:'start',size:22,w:900});txt(top,790,280,'small, above the water',{a:'start',size:16,dim:1});
    await A.fade(top,1,300);
    const tiles=[[560,430,'f1.parquet'],[700,430,'f2.parquet'],[630,492,'f3.parquet'],[770,492,'f4.parquet']].map(([x,y,s])=>ftile(sv,x,y,s,{w:130,h:40,size:13}));
    for(const f of tiles) A.pop(f,260);
    await A.wait(300);
    const bot=G(sv,0,0,0);txt(bot,900,430,'data files',{a:'start',size:22,w:900});txt(bot,900,460,'huge, below the water',{a:'start',size:16,dim:1});
    await A.fade(bot,1,300);
  }});

/* ===== Why ===== */
slide({id:'lake',wl:330,title:'First, why: tables moved onto object storage',
  sub:'A data lake stores open files cheaply and any engine can read them. But files alone are not a table.',
  cap:'A warehouse keeps storage and compute inside one product. A data lake splits them: data sits as open files such as Parquet in cheap object storage, and any engine can read it. What gets lost is the table itself. Something has to say which files belong to it, with what schema, as of which moment.',
  async play(A){
    const wh=node(sv,150,105,'database','data warehouse',{r:40,sub:'storage + engine in one box'});await A.pop(wh);
    const p1=pill(sv,172,250,'lock','one engine, costly to grow',{size:15});await A.pop(p1);
    const a=arr(sv,290,105,400,105,{c:'hl'});const al=G(sv,0,0,0);txt(al,345,78,'data lake',{size:16,w:900});
    await A.draw(a,400);await A.fade(al,1,250);
    const st=G(sv,0,0,0);rowlab(st,30,365,'object storage: cheap, nearly unlimited');await A.fade(st,1,250);
    const fs=[];for(let j=0;j<2;j++)for(let i=0;i<6;i++)fs.push(ftile(sv,430+i*136,425+j*55,`f${j*6+i+1}.parquet`,{w:128,h:40,size:12}));
    for(const f of fs) A.pop(f,160);
    await A.wait(350);
    const eng=['logo-spark','logo-trino','logo-flink'],nm=['Spark','Trino','Flink'],ex=[520,680,840];
    for(let i=0;i<3;i++){const e=node(sv,ex[i],90,eng[i],nm[i],{r:30,isz:36,ls:15,ly:16});await A.pop(e,220);const l=arr(sv,ex[i],158,ex[i],396,{sw:3});await A.draw(l,300);}
    const g1=pill(sv,1085,80,'lock-open','open files, any engine',{k:'ok',size:15});await A.pop(g1);
    const g2=pill(sv,1085,135,'expand','storage and compute grow apart',{k:'ok',size:15});await A.pop(g2);
    await A.wait(500);
    const q=pill(sv,640,548,'triangle-alert','but which files are the table, right now?',{k:'bad',size:16});await A.pop(q);await A.pulse(q);
  }});

slide({id:'problem',wl:230,title:'The problem: a table that is just folders',
  sub:'Old-style (Hive) tables are directories. The folder layout is the table.',
  cap:'To plan a query the engine must list folders, which is slow on object storage. A reader can see half of a write, because many files cannot be added in one step. And users must know the folder layout to filter well.',
  async play(A){
    const eng=node(sv,150,105,'server','query engine',{r:40});
    const hms=node(sv,420,105,'database','Hive Metastore',{r:40,sub:'partition → folder'});
    await A.pop(eng);await A.pop(hms);
    const X=[300,640,980],D=['date=12-01/','date=12-02/','date=12-03/'];
    const fs=X.map((x,i)=>pill(sv,x,300,'folder',D[i],{mono:1,size:15}));
    for(const f of fs) await A.pop(f,220);
    const files=[];X.forEach(x=>[-60,0,60].forEach(d=>{const g=G(sv,0,0,0);ico(g,'file',x+d,378,34,C.ice);files.push(g);}));
    for(const f of files) A.fade(f,1,200);
    const cnt=G(sv,0,0,0);const n=bignum(cnt,1060,92,'0',{size:54});txt(cnt,1060,140,'LIST calls',{size:17,dim:1});
    await A.fade(cnt,1,250);
    const pr=[];
    for(let i=0;i<3;i++){const l=carr(sv,185,140,X[i]-120,190,X[i],276,{dash:'2 9',sw:3,c:'ice'});pr.push(l);await all(A.draw(l,380),A.count(n,i,i+1,380));}
    const more=G(sv,0,0,0);txt(more,1060,182,'one per folder (illustrative count)',{size:14,dim:1,w:700});
    await A.fade(more,1,250);await A.count(n,3,12000,1100);
    for(const l of pr) A.fade(l,0,300);
    // a writer adds three files, a reader sees two
    const w=node(sv,1185,300,'pen-line','writer',{r:30,isz:28,ls:15});await A.pop(w);
    const nf=[-60,0,60].map(d=>{const g=G(sv,0,0,0);ico(g,'file-plus',980+d,450,34,C.hl);return g;});
    await A.fade(nf[0],1,250);await A.fade(nf[1],1,250);
    const warn=pill(sv,600,452,'triangle-alert','a reader sees 2 of 3 new files',{k:'bad',size:16});await A.pop(warn);
    await A.wait(500);await A.fade(nf[2],1,250);
    const P=[['folder-tree','slow listing'],['ban','no atomic commit'],['eye','users must know the layout']];
    const ps=P.map(([ic,l],i)=>pill(sv,260+i*380,545,ic,l,{size:16}));
    for(const p of ps) await A.pop(p,260);
  }});

slide({id:'pain',wl:470,title:'What breaks in daily work',
  sub:'Folder tables cope with append-only batch jobs. Everything else is fragile.',
  cap:'A folder table is only folders plus a list of partitions. There is nowhere to record versions, which column is which, or who committed what. So changes that sound simple turn into full rewrites, or into wrong results that nobody notices.',
  async play(A){
    const R=[['rename or drop a column','old files show NULLs or stale values'],
      ['change partitioning, month → day','rewrite the whole table and every query'],
      ['two jobs write at once','no safe commit: work is lost or doubled'],
      ['undo a bad load','no earlier version to go back to'],
      ['delete a few rows','rewrite whole partitions by hand']];
    const t=tbl(sv,150,36,[430,520],['what you want to do','what happens on a folder table'],R,{rh:64,mono:false,fs:16,hs:15});
    await A.fade(t.g,1,350);
    for(let i=0;i<R.length;i++){await A.fade(t.rows[i],1,300);const b=badge(sv,1132,t.rows[i]._y,'del','x',{r:15});await A.pop(b,220);await A.wait(250);}
    const h=pill(sv,640,535,'history','built for HDFS and nightly batch, then stretched to the cloud',{size:16});await A.pop(h);
  }});

slide({id:'fixes',wl:480,title:'What Iceberg sets out to fix',
  sub:'Iceberg was created at Netflix in 2017 for these problems and has been an Apache project since 2018.',
  cap:'Iceberg moves the definition of a table out of the folder layout and into metadata files. Every fix on the right follows from that one move. The rest of this deck shows how each one works.',
  async play(A){
    const R=[['folder-tree','slow folder listing','list','file lists kept in metadata','Reads'],
      ['ban','half-written results','git-commit-horizontal','atomic commits, isolated reads','Writes'],
      ['undo-2','no way back','history','snapshots and time travel','Time travel'],
      ['columns-3','risky schema changes','hash','columns tracked by ID','Evolution'],
      ['eye','users must know the layout','grid-3x3','hidden partitions that can change','Evolution'],
      ['lock','tied to one engine','lock-open','open spec, many engines','Basics']];
    const hd=G(sv,0,0,0);txt(hd,330,30,'folder tables',{size:15,w:900,dim:1});txt(hd,790,30,'Iceberg',{size:15,w:900,fill:C.acc});txt(hd,1130,30,'covered in',{size:15,w:900,dim:1});
    await A.fade(hd,1,250);
    for(let i=0;i<R.length;i++){const [a,b,c,d,s]=R[i],y=78+i*68;
      const L=pill(sv,330,y,a,b,{size:16,w:340});await A.pop(L,220);
      const l=arr(sv,512,y,596,y,{c:'hl',sw:3});await A.draw(l,220);
      const Rr=pill(sv,790,y,c,d,{k:'ok',size:16,w:370});await A.pop(Rr,240);
      const sg=G(sv,0,0,0);txt(sg,1130,y,s,{size:16,w:800,dim:1});A.fade(sg,1,250);await A.wait(150);}
    const k=pill(sv,640,540,'file-json','one move: the table is defined by metadata, not by folders',{k:'hl',size:16});await A.pop(k);
  }});

slide({id:'idea',wl:300,title:'The idea: track files, not folders',
  sub:'Iceberg keeps an explicit list of every file in the table, inside metadata files.',
  cap:'Engines read and write through one open spec, so Spark, Trino, Flink and others can share the same table. The data never leaves your object storage, and nothing needs a folder listing.',
  async play(A){
    const eng=['logo-spark','logo-trino','logo-flink','logo-snowflake'],nm=['Spark','Trino','Flink','Snowflake'];
    const es=eng.map((ic,i)=>node(sv,330+i*207,62,ic,nm[i],{r:30,isz:36,ls:15,ly:16}));
    for(const e of es) await A.pop(e,220);
    const spec=G(sv,0,0,0);card(spec,240,150,800,96);ico(spec,'logo-iceberg',300,198,56);
    txt(spec,345,182,'Iceberg table format',{a:'start',size:26,w:900});txt(spec,345,216,'an open spec: metadata that lists every file and its stats',{a:'start',size:16,dim:1,w:700});
    await A.pop(spec);
    const ls=es.map((e,i)=>arr(sv,330+i*207,118,330+i*207+(640-330-i*207)*.15,146,{sw:3}));
    await all(...ls.map(l=>A.draw(l,280)));
    const st=G(sv,0,0,0);rowlab(st,30,330,'object storage: S3, GCS, ADLS, HDFS');await A.fade(st,1,250);
    const l2=arr(sv,640,250,640,355,{c:'hl'});await A.draw(l2,350);
    const m=[['metadata.json','file-json'],['manifest list','list'],['manifest','list-checks']].map(([s,ic],i)=>ftile(sv,330+i*200,385,s,{w:180,icon:ic,mono:false,w800:1}));
    for(const x of m) await A.pop(x,240);
    const d=[];for(let i=0;i<6;i++)d.push(ftile(sv,265+i*150,480,`f${i+1}.parquet`,{w:136,h:40,size:13}));
    for(const x of d) A.pop(x,200);
    await A.wait(300);
    const k=pill(sv,1060,385,'list','a file list, not a folder scan',{k:'hl',size:16});await A.pop(k);
    const z=G(sv,0,0,0);txt(z,1060,440,'0 folder listings',{size:20,w:900});await A.fade(z,1,250);
  }});

slide({id:'layers',wl:200,berg:[640,78,180],bergOp:.25,title:'The layers, top to bottom',
  sub:'Five kinds of files. Each layer points to the one below it.',
  cap:'The catalog points to the current metadata file. It names the current snapshot, whose manifest list points to manifests, which list the data files and their stats. The metadata is small and sits on top; the data is the big mass below.',
  async play(A){
    const R=[[95,'catalog','name → pointer'],[150,'metadata file','schema, snapshots'],[250,'manifest list','one per snapshot'],[345,'manifests','file list + stats'],[460,'data files','your rows, in Parquet']];
    const labs=R.map(([y,a,b])=>{const g=G(sv,0,0,0);rowlab(g,30,y,a);txt(g,1250,y,b,{a:'end',size:16,dim:1,w:700});return g;});
    const cat=ftile(sv,330,95,'db.events',{w:190,icon:'book-open'});
    const md=ftile(sv,330,150,'v3.metadata.json',{w:230,icon:'file-json'});
    const ml=ftile(sv,330,250,'snap-3.avro',{w:190,icon:'list'});
    const mf=[ftile(sv,230,345,'m1.avro',{w:150,icon:'list-checks'}),ftile(sv,530,345,'m2.avro',{w:150,icon:'list-checks'})];
    const df=[];for(let i=0;i<6;i++)df.push(ftile(sv,260+i*140,460,`f${i+1}.parquet`,{w:128,h:40,size:13}));
    await A.fade(labs[0],1,200);await A.pop(cat);
    await A.fade(labs[1],1,200);let l=arr(sv,330,117,330,126,{sw:3});await A.draw(l,150);await A.pop(md);
    await A.fade(labs[2],1,200);l=arr(sv,330,172,330,226);await A.draw(l,300);await A.pop(ml);
    await A.fade(labs[3],1,200);
    for(let i=0;i<2;i++){l=arr(sv,330+(i?40:-40),272,i?500:250,321);await A.draw(l,260);await A.pop(mf[i],240);}
    await A.fade(labs[4],1,200);
    for(let i=0;i<6;i++){const s=i<3?0:1;l=arr(sv,s?530:230,367,260+i*140,438,{sw:2.5,noarrow:1});A.draw(l,250);await A.pop(df[i],180);}
    const sz=G(sv,0,0,0);
    const b1=pill(sz,880,150,'file-json','kilobytes to megabytes',{size:15,h:36,show:1});
    const b2=pill(sz,1110,540,'database','gigabytes to petabytes',{size:15,h:36,show:1});
    await A.fade(sz,1,400);
  }});

/* ===== Anatomy ===== */
slide({id:'catalog',wl:470,title:'Catalog: one pointer per table',
  sub:'The catalog maps a table name to the location of its current metadata file.',
  cap:'Its one hard job is to swap that pointer atomically. Common catalogs: the REST catalog (served by Polaris, Unity, Nessie, Gravitino and others), Hive Metastore, AWS Glue and JDBC. A commit never touches the data files below.',
  async play(A){
    const cat=node(sv,150,230,'book-open','catalog',{r:56,ls:20});
    await A.pop(cat);
    const rows=[['db.events','…/00003-a1f.metadata.json'],['db.users','…/00041-9c2.metadata.json'],['db.orders','…/00007-e55.metadata.json']];
    const t=tbl(sv,320,90,[260,590],['table','pointer to the current metadata file'],rows,{rh:50,fs:16});
    await A.fade(t.g,1,300);
    for(const r of t.rows) await A.fade(r,1,220);
    const l=carr(sv,210,215,260,160,312,166);await A.draw(l,350);
    const at=pill(sv,150,350,'lock','atomic swap',{k:'ink',size:16});await A.pop(at);
    await A.wait(300);
    const sw=pill(sv,780,350,'refresh-cw','commit: 00003 → 00004',{k:'hl',size:17,h:46});await A.pop(sw);
    const pt=t.rows[0].querySelectorAll('text')[1];
    await A.fade(pt,0,200);pt.textContent='…/00004-7bd.metadata.json';pt.setAttribute('fill','#C77800');await A.fade(pt,1,250);
    const ok=badge(sv,1188,t.rows[0]._y,'ok','check',{r:15});await A.pop(ok);
    const K=[['globe','REST'],['database','Hive Metastore'],['cloud','AWS Glue'],['server','JDBC']];
    const kg=G(sv,0,0,0);K.forEach(([ic,l],i)=>pill(kg,430+i*190,425,ic,l,{size:15,h:38,show:1}));
    await A.fade(kg,1,350);
    const sb=seabed(sv,540,8,{label:'data files: untouched by a commit'});await A.fade(sb,1,400);
  }});

slide({id:'metadata',wl:520,title:'Metadata file: the whole table state',
  sub:'A JSON file with the schema, partition spec, properties and the list of snapshots.',
  cap:'Metadata files are never edited. Each commit writes a new one (v1, v2, v3 …) and the catalog pointer moves to it. The old ones stay, which is what makes time travel possible.',
  async play(A){
    const olds=[0,1].map(i=>{const g=G(sv,0,0,0);card(g,36+i*44,120+i*44,170,320,{flat:1});txt(g,121+i*44,144+i*44,`v${i+1}.metadata.json`,{size:13,mono:1,dim:1});return g;});
    for(const o of olds) await A.fade(o,1,220);
    const p=pill(sv,470,36,'book-open','the catalog points here',{k:'ink',size:15,h:36});await A.pop(p);
    const md=doc(sv,470,290,450,380,'v3.metadata.json',{icon:'file-json',nsize:17});
    const l=arr(sv,470,56,470,96,{sw:3});await A.draw(l,200);
    await A.pop(md);
    const rows=[['columns-3','schema: 1 ts · 2 user · 3 amount'],['grid-3x3','partition spec: day(ts)'],['list','sort order, properties'],['camera','snapshots: 1, 2, 3'],['pointer','current-snapshot-id: 3']];
    for(const [ic,s] of rows) await docLine(A,md,s,{icon:ic,size:15,step:58,mono:1});
    const N=[['schema','columns tracked by id, not name'],['partition spec','how rows group into partitions'],['snapshots','every version of the table'],['current snapshot','what readers see now']];
    const ng=N.map(([a,b],i)=>{const g=G(sv,0,0,0);txt(g,740,150+i*82,a,{a:'start',size:20,w:900});txt(g,740,178+i*82,b,{a:'start',size:16,dim:1,w:700});return g;});
    for(const n of ng) await A.fade(n,1,240);
    const sb=seabed(sv,562,8);await A.fade(sb,1,400);
  }});

slide({id:'manifestlist',wl:520,title:'Manifest list: the index of one snapshot',
  sub:'Each snapshot has exactly one manifest list. Each row points to a manifest and summarizes it.',
  cap:'Each row carries the partition range its manifest covers and how many files it added or removed. A reader can skip a whole manifest from this row alone, without opening it.',
  async play(A){
    const sn=node(sv,120,230,'camera','snapshot 3',{r:46});await A.pop(sn);
    const rows=[['m1.avro','12-01 … 12-01','120','0'],['m2.avro','12-02 … 12-02','95','0'],['m3.avro','12-03 … 12-04','40','3']];
    const t=tbl(sv,250,100,[220,260,200,200],['manifest','partition range','files added','files deleted'],rows,{rh:56,fs:16});
    await A.fade(t.g,1,300);
    const l=arr(sv,170,230,242,230);await A.draw(l,250);
    for(const r of t.rows) await A.fade(r,1,240);
    const hl=E('rect',{x:t.x+220+4,y:t.y+4,width:252,height:t.H-8,rx:12,fill:'none',stroke:C.hl,'stroke-width':4,opacity:0},t.g);await A.fade(hl,1,300);
    const q=pill(sv,595,400,'search',"WHERE ts = '2026-12-03'",{k:'ink',mono:1,size:16});await A.pop(q);
    await all(A.fade(t.rows[0],.3,300),A.fade(t.rows[1],.3,300));
    const mk=[['x','del'],['x','del'],['check','ok']].map(([ic,k],i)=>badge(sv,1150,t.rows[i]._y,k,ic,{r:15}));
    for(const m of mk) await A.pop(m,200);
    const n=G(sv,0,0,0);bignum(n,560,472,'3 → 1',{size:44});txt(n,670,472,'manifests to open',{a:'start',size:17,dim:1});await A.fade(n,1,300);
    const sb=seabed(sv,562,8);await A.fade(sb,1,400);
  }});

slide({id:'manifest',wl:520,title:'Manifest: data files plus their stats',
  sub:'A manifest lists data files, each with its partition, row count and per-column min and max.',
  cap:'These column stats let the engine skip files without reading them. Each entry is also marked ADDED, EXISTING or DELETED for the snapshot that wrote it.',
  async play(A){
    const rows=[['f7.parquet','12-03','1.2M','0','480'],['f8.parquet','12-03','0.9M','210','9,900'],['f9.parquet','12-03','1.1M','5','150']];
    const t=tbl(sv,150,80,[230,170,140,200,200],['data file','partition','rows','amount min','amount max'],rows,{rh:56,fs:16});
    await A.fade(t.g,1,300);
    for(const r of t.rows) await A.fade(r,1,240);
    const hl=E('rect',{x:t.x+540+4,y:t.y+4,width:392,height:t.H-8,rx:12,fill:'none',stroke:C.hl,'stroke-width':4,opacity:0},t.g);await A.fade(hl,1,300);
    const q=pill(sv,640,365,'search','WHERE amount > 1000',{k:'ink',mono:1,size:17});await A.pop(q);
    await all(A.fade(t.rows[0],.3,300),A.fade(t.rows[2],.3,300));
    const mk=[['x','del'],['check','ok'],['x','del']].map(([ic,k],i)=>badge(sv,1118,t.rows[i]._y,k,ic,{r:15}));
    for(const m of mk) await A.pop(m,200);
    const notes=G(sv,0,0,0);txt(notes,1150,t.rows[0]._y,'max 480',{a:'start',size:14,dim:1});txt(notes,1150,t.rows[2]._y,'max 150',{a:'start',size:14,dim:1});await A.fade(notes,1,250);
    const n=G(sv,0,0,0);bignum(n,560,440,'3 → 1',{size:44});txt(n,670,440,'files to read',{a:'start',size:17,dim:1});await A.fade(n,1,300);
    const st=G(sv,0,0,0);[['ADDED','ok'],['EXISTING','frost'],['DELETED','bad']].forEach(([s,k],i)=>pill(st,420+i*220,560,null,s,{k,mono:1,size:14,h:34,show:1}));
    await A.fade(st,1,300);
  }});

slide({id:'datafiles',wl:150,title:'Data files: written once, never edited',
  sub:'Rows live in Parquet (or ORC, Avro) files. Iceberg never changes a file in place.',
  cap:'A change adds new files and records which old files no longer count. Because files never change, a reader holding an older file list still gets a consistent answer.',
  async play(A){
    const top=pill(sv,640,70,'lock','files are immutable',{k:'ink',size:17});await A.pop(top);
    const pq=node(sv,170,330,'logo-parquet','Parquet',{r:56,under:false,isz:64,lfill:C.foam});await A.pop(pq);
    const f=G(sv,0,0,0);card(f,330,190,400,350);txt(f,530,218,'f8.parquet',{size:18,mono:1});
    for(let r=0;r<3;r++){E('rect',{x:350,y:244+r*96,width:360,height:84,rx:12,fill:'rgba(255,255,255,.10)'},f);txt(f,410,286+r*96,`row group ${r+1}`,{size:14,dim:1});
      ['ts','user','amount'].forEach((c,i)=>{E('rect',{x:480+i*76,y:256+r*96,width:66,height:60,rx:9,fill:'rgba(159,214,245,.28)'},f);txt(f,513+i*76,286+r*96,c,{size:13,mono:1});});}
    await A.fade(f,1,400);
    const u=pill(sv,1000,220,'pen-line','UPDATE 1 row',{k:'ink',size:16,under:false});await A.pop(u);
    const old=ftile(sv,1000,300,'f8.parquet',{w:190});await A.pop(old);
    const nw=ftile(sv,1000,420,'f10.parquet',{w:190,hl:'new',icon:'file-plus'});await A.pop(nw);
    const x=E('line',{x1:915,y1:300,x2:1085,y2:300,stroke:C.bad,'stroke-width':5,'stroke-linecap':'round',opacity:0});await A.fade(x,1,250);
    const g=G(sv,0,0,0);txt(g,1000,346,'no longer counted from snapshot 4',{size:14,fill:C.bad});txt(g,1000,466,'added in snapshot 4',{size:14,fill:C.hl});await A.fade(g,1,300);
    const b=G(sv,0,0,0);txt(b,640,570,'older snapshots still list f8.parquet, so their readers keep working',{size:17,w:800});await A.fade(b,1,300);
  }});

slide({id:'formats',wl:300,title:'Why three file formats',
  sub:'Each layer uses the format that fits how it is read and written.',
  cap:'The metadata file is small and every catalog and tool reads it, so plain JSON is enough. Manifests are read a whole entry at a time and written at every commit, which suits a row format like Avro. Data files are scanned a few columns at a time, which suits a column format like Parquet (ORC and Avro are allowed too). The cost: on very wide tables, per-column stats make manifests large, which format v4 addresses.',
  async play(A){
    /* a small table of cells; returns the cells so rows or columns can light up */
    const grid=(x,y,u)=>{const g=G(sv,0,0,0),cs=[];for(let r=0;r<5;r++){cs.push([]);for(let c=0;c<6;c++)cs[r].push(E('rect',{x:x+c*38,y:y-55+r*23,width:32,height:17,rx:4,fill:u?'rgba(255,255,255,.2)':'#CFE4F4'},g));}return {g,cs};};
    const lines=(y,a,b)=>{const g=G(sv,0,0,0);txt(g,880,y-13,a,{a:'start',size:17,w:800});txt(g,880,y+15,b,{a:'start',size:16,dim:1,w:700});return g;};
    // 1 metadata file: JSON
    const t1=ftile(sv,140,75,'v3.metadata.json',{w:210,icon:'file-json'});await A.pop(t1);
    const p1=pill(sv,418,75,null,'JSON',{k:'ink',size:17,w:150});await A.pop(p1);
    const j=G(sv,0,0,0);txt(j,695,75,'{ schema, snapshots, … }',{size:16,mono:1,w:700});await A.fade(j,1,300);
    await A.fade(lines(75,'small, human-readable','read by every catalog and tool'),1,300);await A.wait(500);
    // 2 manifests: Avro, row by row
    const t2=ftile(sv,140,205,'m3.avro',{w:210,icon:'list-checks'});await A.pop(t2);
    const p2=pill(sv,418,205,'rows-3','Avro: row by row',{k:'hl',size:16});await A.pop(p2);
    const g2=grid(585,205,false);await A.fade(g2.g,1,300);
    for(let r=0;r<5;r++){g2.cs[r].forEach(c=>c.setAttribute('fill',C.hl));await A.wait(170);}
    await A.fade(lines(205,'planning reads whole entries','small files, written at every commit'),1,300);await A.wait(500);
    // 3 data files: Parquet, column by column
    const t3=ftile(sv,140,410,'f8.parquet',{w:210});await A.pop(t3);
    const p3=pill(sv,418,410,'columns-3','Parquet: column by column',{k:'hl',size:16});await A.pop(p3);
    const g3=grid(585,410,true);await A.fade(g3.g,1,300);
    for(const c of [1,4]){for(let r=0;r<5;r++){g3.cs[r][c].setAttribute('fill',C.hl);await A.wait(90);}}
    await A.fade(lines(410,'queries read a few columns of many rows','similar values together compress well'),1,300);await A.wait(500);
    const k=pill(sv,640,545,'triangle-alert','cost: wide tables make manifest stats large; v4 moves to column-oriented stats',{size:16});await A.pop(k);
  }});
