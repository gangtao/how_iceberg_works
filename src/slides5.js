/* ===== Streaming ===== */
/* a Kafka-style log: numbered event boxes left to right; returns {g, boxes, add()} */
function tape(p,x0,y,n,start,o={}){const g=G(p,0,0,o.show?1:0),bw=o.bw||54,step=bw+8,boxes=[];
  const mk=(i,show)=>{const b=G(g,x0+i*step,y,show?1:0);E('rect',{x:-bw/2,y:-21,width:bw,height:42,rx:9,fill:'#fff',stroke:C.ice,'stroke-width':1.6},b);txt(b,0,0,String(start+i),{size:13,mono:1,fill:C.acc,w:800});return b;};
  for(let i=0;i<n;i++)boxes.push(mk(i,true));
  g._add=()=>{const b=mk(boxes.length,false);boxes.push(b);return b;};g._boxes=boxes;g._step=step;return g;}

slide({id:'stream-table',wl:300,title:'A stream and a table: two views of the same data',
  sub:'A Kafka topic is a log of events as they happen. An Iceberg table is everything that has happened.',
  cap:'Streams are fresh but short: milliseconds of delay, days of retention, read by offset. Tables are complete but a little behind: minutes of delay, years of history, read with SQL. The interesting part is the bridge between them.',
  async play(A){
    const kf=node(sv,90,140,'logo-kafka',null,{r:38,isz:44});await A.pop(kf);
    const lb=G(sv,0,0,0);rowlab(lb,170,80,'stream: a Kafka topic');await A.fade(lb,1,200);
    const t=tape(sv,175,140,9,1001);await A.fade(t,1,300);
    for(let i=0;i<3;i++){const b=t._add();await A.pop(b,220);}
    const hot=G(sv,0,0,0);txt(hot,1010,110,'fresh',{a:'start',size:22,w:900});txt(hot,1010,140,'milliseconds behind',{a:'start',size:15,dim:1});txt(hot,1010,164,'days of retention, read by offset',{a:'start',size:15,dim:1});
    await A.fade(hot,1,300);
    const tb=G(sv,0,0,0);card(tb,175,370,720,190);ico(tb,'logo-iceberg',210,400,30);txt(tb,236,400,'table: Iceberg',{a:'start',size:17,w:900});
    for(let r=0;r<5;r++)E('rect',{x:195,y:428+r*25,width:680,height:19,rx:5,fill:'rgba(191,227,247,'+(.18+r*.05)+')'},tb);
    await A.fade(tb,1,400);
    const cold=G(sv,0,0,0);txt(cold,1010,420,'complete',{a:'start',size:22,w:900});txt(cold,1010,450,'minutes behind',{a:'start',size:15,dim:1});txt(cold,1010,474,'years of history, read with SQL',{a:'start',size:15,dim:1});
    await A.fade(cold,1,300);
    const br=arr(sv,560,170,560,360,{c:'hl',dash:'6 8'});await A.draw(br,450);
    const q=pill(sv,560,300,'link','how do they meet?',{k:'hl',size:16});await A.pop(q);
  }});

slide({id:'stream-sink',wl:250,title:'Streaming into Iceberg: one commit per checkpoint',
  sub:'A streaming job writes Parquet files all the time, but commits them only when a checkpoint completes.',
  cap:'Files written between checkpoints stay invisible. When Flink completes a checkpoint, the sink commits them as one snapshot, tied to that checkpoint, so each event lands exactly once. Commit more often for a fresher table, at the price of more small files and snapshots.',
  async play(A){
    const kf=node(sv,80,95,'logo-kafka',null,{r:32,isz:38});await A.pop(kf);
    const t=tape(sv,150,95,5,2001);await A.fade(t,1,300);
    const fl=node(sv,640,95,'logo-flink','Flink',{r:40,isz:46,sub:'Iceberg sink'});await A.pop(fl);
    const ring=E('circle',{cx:640,cy:95,r:50,fill:'none',stroke:C.hl,'stroke-width':6,'stroke-linecap':'round',transform:'rotate(-90 640 95)',opacity:0});
    const RL=2*Math.PI*50;ring.style.strokeDasharray=RL;ring.style.strokeDashoffset=RL;
    const cl=G(sv,0,0,0);txt(cl,640,22,'checkpoint',{size:14,fill:'#C77800',w:900});
    const snl=G(sv,0,0,0);rowlab(snl,820,48,'snapshots');E('line',{x1:820,y1:95,x2:1220,y2:95,stroke:C.ice,'stroke-width':4,'stroke-linecap':'round'},snl);await A.fade(snl,1,250);
    const fl2=G(sv,0,0,0);rowlab(fl2,30,285,'data files');await A.fade(fl2,1,200);
    const nCommit=G(sv,0,0,0);const cN=bignum(nCommit,1120,420,'0',{size:46});txt(nCommit,1120,456,'commits',{size:15,dim:1});
    const cF=txt(nCommit,1120,510,'0',{size:46,w:900});txt(nCommit,1120,546,'files',{size:15,dim:1});await A.fade(nCommit,1,250);
    for(let c=0;c<3;c++){
      // events flow into Flink
      const evs=[0,1,2].map(i=>{const e=G(sv,420,95,0);E('circle',{r:9,fill:C.acc},e);return e;});
      await all(...evs.map((e,i)=>A.wait(i*150).then(async()=>{e.style.opacity=1;await A.to(e,{x:600},450);await A.fade(e,0,120);})));
      // files written, not visible yet
      const x=230+c*270;const fs=[[x-62,330],[x+62,330],[x-62,385],[x+62,385]].map(([fx,fy],j)=>ftile(sv,fx,fy,`c${c+1}-${j+1}.parquet`,{w:118,h:40,size:12,icon:null,hl:'new'}));
      fs.forEach(f=>{f.querySelector('rect').setAttribute('stroke-dasharray','6 6');});
      await all(...fs.map((f,j)=>A.wait(j*120).then(()=>A.fade(f,.55,250))));
      ring.setAttribute('opacity',1);await A.tw(900,p=>ring.style.strokeDashoffset=RL*(1-p));A.fade(cl,1,150);
      // commit: files become solid, a snapshot appears
      fs.forEach(f=>{f.querySelector('rect').removeAttribute('stroke-dasharray');});
      await all(...fs.map(f=>A.fade(f,1,200)));
      const sx=880+c*130;const d=G(sv,sx,95,0);E('circle',{r:16,fill:'#fff',stroke:C.hl,'stroke-width':4},d);txt(d,0,0,String(c+1),{size:14,w:900,fill:'#C77800'});
      if(!c)await A.draw(arr(sv,692,95,808,95,{c:'hl',sw:3}),250);await A.pop(d,260);
      await all(A.count(cN,c,c+1,250),A.count(cF,c*4,c*4+4,250));
      ring.style.strokeDashoffset=RL;await A.fade(cl,0,150);
    }
    const n1=pill(sv,640,470,'circle-check','exactly-once: each commit is tied to a checkpoint',{size:15,h:36});await A.pop(n1);
    const n2=pill(sv,640,530,'timer','more commits → fresher table, more small files',{size:15,h:36});await A.pop(n2);
  }});

slide({id:'topic-table',wl:270,title:'A topic that is also a table',
  sub:'Confluent Tableflow turns a Kafka topic into an Iceberg table without a pipeline to build.',
  cap:'Tableflow reads the topic, takes the schema from Schema Registry, writes Parquet, commits about every 5 minutes, compacts small files and publishes the table to a catalog any engine can query. Redpanda, Aiven and StreamNative build the same idea into the broker; Aiven\'s version keeps one copy of the data for both Kafka and Iceberg.',
  async play(A){
    const kf=node(sv,70,100,'logo-kafka',null,{r:32,isz:38});await A.pop(kf);
    const t=tape(sv,140,100,5,3001);await A.fade(t,1,250);
    const sr=node(sv,250,200,'file-json','Schema Registry',{r:26,isz:26,ls:14,ly:16});await A.pop(sr);
    const tf=node(sv,580,105,'logo-confluent','Tableflow',{r:44,isz:56});await A.pop(tf);
    await all(A.draw(arr(sv,440,100,530,103),300),A.draw(carr(sv,278,195,420,190,545,135,{sw:3}),350));
    const cat=node(sv,850,105,'book-open','catalog',{r:36,sub:'Iceberg REST, Glue, Unity, Polaris'});
    await A.draw(arr(sv,628,105,808,105),300);await A.pop(cat);
    const en=[['logo-snowflake',50],['logo-trino',120],['logo-spark',190]].map(([ic,y])=>node(sv,1150,y,ic,null,{r:26,isz:32}));
    for(const e of en) A.pop(e,220);
    for(const y of [50,120,190])A.draw(arr(sv,890,105,1118,y,{sw:2.5}),300);
    await A.wait(300);
    const fl=G(sv,0,0,0);rowlab(fl,30,300,'Iceberg table in object storage');await A.fade(fl,1,200);
    await A.draw(arr(sv,580,152,580,312,{c:'hl'}),350);
    const fs=[0,1,2,3,4,5].map(i=>ftile(sv,240+i*150,345,`p${i+1}.parquet`,{w:140,h:40,size:13,hl:'new'}));
    for(const f of fs) A.pop(f,200);
    const f2=pill(sv,455,240,'timer','about every 5 minutes',{size:14,h:32}),f3=pill(sv,850,240,'combine','compacts small files',{size:14,h:32});
    await all(A.pop(f2),A.pop(f3));
    const ib=G(sv,0,0,0);rowlab(ib,30,420,'the same idea, inside the broker');
    [['Redpanda','Iceberg Topics'],['Aiven','Iceberg Topics: one copy, two views'],['StreamNative','Ursa']].forEach(([a,b],i)=>pill(ib,[190,560,960][i],470,'server',`${a}: ${b}`,{size:14,h:36,show:1}));
    await A.fade(ib,1,400);
  }});

slide({id:'cdc',wl:280,title:'Changes in, changes out',
  sub:'Database changes become upserts in Iceberg, and Iceberg can itself be read as a stream.',
  cap:'An upsert sink turns each update into "delete the old row by key, insert the new one", usually with equality deletes, which are cheap to write from a stream. Going the other way, a streaming reader follows the table snapshot by snapshot and picks up only what was appended since the last one.',
  async play(A){
    const db=node(sv,80,110,'database','database',{r:36,sub:'change log (CDC)'});await A.pop(db);
    const fl=node(sv,560,110,'logo-flink','Flink',{r:38,isz:44,sub:'upsert sink'});
    const ev=[['+ id 7','ok'],['~ id 3','hl'],['− id 5','bad']].map(([s,k],i)=>pill(sv,200,110,null,s,{k,mono:1,size:14,h:32,w:92}));
    await A.pop(fl);
    for(let i=0;i<3;i++){A.pop(ev[i],200);await A.to(ev[i],{x:260+i*100},450);}
    await A.wait(200);
    await all(...ev.map(e=>A.to(e,{x:520,o:0},450)));
    await A.press(fl);
    const up=pill(sv,550,540,null,'update = delete old row + insert new row',{size:14,h:32});await A.pop(up);
    await all(A.draw(arr(sv,540,152,420,330,{c:'hl'}),350),A.draw(arr(sv,580,152,700,330,{c:'vio'}),350));
    const df=doc(sv,380,385,250,100,'data file',{hl:'new',mono:false,icon:'file-plus'});await A.pop(df);await docLine(A,df,'rows: id 7, id 3 (new)',{mono:1,size:13});
    const ed=doc(sv,720,385,250,100,'equality delete',{hl:'vio',mono:false,icon:'file-minus'});await A.pop(ed);await docLine(A,ed,'id IN (3, 5)',{mono:1,size:13});
    // read back as a stream
    const sl=G(sv,0,0,0);rowlab(sl,860,50,'snapshots');E('line',{x1:860,y1:110,x2:1230,y2:110,stroke:C.ice,'stroke-width':4,'stroke-linecap':'round'},sl);await A.fade(sl,1,250);
    const ds=[7,8,9].map((n,i)=>{const g=G(sv,900+i*120,110,0);E('circle',{r:16,fill:'#fff',stroke:C.acc,'stroke-width':4},g);txt(g,0,0,String(n),{size:14,w:900,fill:C.acc});return g;});
    for(const d of ds) await A.pop(d,200);
    const rd=node(sv,1110,420,'refresh-cw','streaming reader',{r:36});await A.pop(rd);
    await all(A.draw(carr(sv,1020,128,1080,250,1100,378,{sw:3}),350),A.draw(carr(sv,1140,128,1150,250,1120,378,{sw:3}),350));
    const nt=pill(sv,1080,520,null,'only appends since snapshot 7',{size:14,h:32});await A.pop(nt);
  }});

slide({id:'streamhouse',wl:330,title:'The streamhouse',
  sub:'Keep the business\'s current state flowing, and land it as open Iceberg tables for everything else.',
  cap:'Confluent describes the streamhouse in five parts: Stream (Kafka), Connect, Process (Flink), Govern and Query, where Tableflow publishes topics as Iceberg tables. In September 2026 Aiven, Confluent, Redpanda, StreamNative and Ververica formed a vendor-neutral Streamhouse Working Group to define the category in the open.',
  async play(A){
    const hd=G(sv,0,0,0);txt(hd,640,40,'capture, transport, transform, govern and serve the current state of the business, continuously',{size:17,w:900});
    txt(hd,640,68,'so that applications and AI agents can act on it',{size:15,dim:1,w:700});await A.fade(hd,1,350);
    const P=[['logo-kafka','Stream','Kafka'],['plug','Connect','connectors'],['logo-flink','Process','Flink'],['shield','Govern','schemas, lineage'],['search','Query','Tableflow and more']];
    const ns=P.map(([ic,l,s],i)=>node(sv,200+i*180,170,ic,l,{r:34,isz:ic.startsWith('logo')?40:32,ls:17,ly:18,sub:s}));
    for(let i=0;i<5;i++){if(i)await A.draw(arr(sv,200+(i-1)*180+38,170,200+i*180-40,170,{sw:3}),200);await A.pop(ns[i],240);}
    const ag=node(sv,1170,120,'bot','AI agents',{r:30,isz:30,ls:15,ly:14}),ap=node(sv,1170,235,'zap','apps',{r:30,isz:30,ls:15,ly:14});
    await all(A.pop(ag),A.pop(ap));
    await all(A.draw(arr(sv,960,160,1130,124,{sw:3}),300),A.draw(arr(sv,960,182,1130,230,{sw:3}),300));
    const hot=G(sv,0,0,0);rowlab(hot,30,300,'hot: milliseconds, the live state');await A.fade(hot,1,250);
    const cold=G(sv,0,0,0);rowlab(cold,30,368,'cold: minutes, the full history');await A.fade(cold,1,250);
    await A.draw(arr(sv,920,262,800,398,{c:'hl'}),400);
    const ic=G(sv,0,0,0);card(ic,220,400,840,104);ico(ic,'logo-iceberg',262,452,44);txt(ic,300,436,'Iceberg tables',{a:'start',size:22,w:900});txt(ic,300,470,'open format, any engine reads the same files',{a:'start',size:15,dim:1});
    ['logo-spark','logo-trino','logo-snowflake'].forEach((l,i)=>node(ic,880+i*62,452,l,null,{r:24,isz:30,show:1,under:false}));
    await A.fade(ic,1,400);
    const wg=pill(sv,640,555,'users','Streamhouse Working Group (Sept 2026): Aiven, Confluent, Redpanda, StreamNative, Ververica',{size:14,h:36});await A.pop(wg);
  }});

/* ===== Upkeep ===== */
slide({id:'compaction',wl:220,title:'Compaction: many small files into a few big ones',
  sub:'Streaming and frequent commits leave lots of small files and delete files. Compaction rewrites them.',
  cap:'A job committing once a minute makes about 1,440 files a day per partition. Compaction (rewrite_data_files) merges them into a handful of large files and applies pending deletes, in one new "replace" snapshot. Readers then open far fewer files.',
  async play(A){
    const q=pill(sv,300,80,'combine','rewrite_data_files',{k:'ink',mono:1,size:16});await A.pop(q);
    const cnt=G(sv,0,0,0);const n=bignum(cnt,820,80,'1,440',{size:52});txt(cnt,820,126,'files',{size:16,dim:1});
    const sz=txt(cnt,1100,80,'3 MB',{size:52,w:900});txt(cnt,1100,126,'average file',{size:16,dim:1});await A.fade(cnt,1,250);
    const g=G(sv,0,0,0);const cells=[];
    for(let i=0;i<240;i++){const x=110+(i%30)*36,y=262+Math.floor(i/30)*26;cells.push(E('rect',{x,y,width:30,height:20,rx:4,fill:(i%37===5||i%53===11)?C.bad:'rgba(191,227,247,.45)'},g));}
    await A.fade(g,1,400);
    const lb=G(sv,0,0,0);txt(lb,640,250,'small files and delete files',{size:15,fill:C.umute});await A.fade(lb,1,200);
    await A.wait(400);
    const big=[];for(let i=0;i<9;i++)big.push(ftile(sv,150+i*122,500,`c${i+1}.parquet`,{w:112,h:60,size:13,hl:'new',icon:null}));
    await all(A.fade(g,.12,800),A.fade(lb,0,300),...big.map((b,i)=>A.wait(i*70).then(()=>A.pop(b,300))),A.count(n,1440,9,900),A.count(sz,3,480,900,v=>Math.round(v)+' MB'));
    const s=pill(sv,300,150,'camera','new snapshot: replace',{size:15,h:34});await A.pop(s);
    illus(sv);
  }});

slide({id:'housekeeping',wl:330,title:'Housekeeping',
  sub:'Three more jobs keep a busy table lean. Managed services often run them on a schedule.',
  cap:'Expire snapshots to drop old versions and their files. Remove orphan files that no snapshot references, such as leftovers from failed writes. Rewrite manifests so planning reads a few well-grouped manifests instead of many small ones.',
  async play(A){
    const J=[['trash-2','expire snapshots','drop old versions','and the files only they use'],['file-x','remove orphan files','delete files no snapshot','references (failed writes)'],['list-checks','rewrite manifests','regroup many small','manifests into a few']];
    const xs=[230,640,1050];
    for(let i=0;i<3;i++){const [ic,t,a,b]=J[i];const g=G(sv,0,0,0);card(g,xs[i]-185,40,370,260);node(g,xs[i],105,ic,null,{r:36,show:1});txt(g,xs[i],175,t,{size:21,w:900});txt(g,xs[i],212,a,{size:15,dim:1,w:700});txt(g,xs[i],236,b,{size:15,dim:1,w:700});await A.pop(g,300);}
    // 1: snapshots fade
    const d=[0,1,2,3,4].map(i=>{const g=G(sv,xs[0]-120+i*60,420,0);E('circle',{r:14,fill:'rgba(255,255,255,.2)',stroke:C.ice,'stroke-width':3},g);return g;});
    for(const x of d) A.pop(x,200);
    // 2: an orphan file
    const ok=[0,1].map(i=>ftile(sv,xs[1]-80+i*160,420,'f'+(i+1)+'.parquet',{w:140,h:40,size:12}));
    const orf=ftile(sv,xs[1],480,'tmp-91.parquet',{w:160,h:40,size:12,hl:'del'});orf.querySelector('rect').setAttribute('stroke-dasharray','6 6');
    for(const f of ok) A.pop(f,200);A.pop(orf,200);
    // 3: many manifests
    const ms=[];for(let i=0;i<8;i++)ms.push(ftile(sv,xs[2]-135+(i%4)*90,400+Math.floor(i/4)*52,'m'+(i+1),{w:80,h:40,size:12,icon:null}));
    for(const m of ms) A.pop(m,150);
    await A.wait(700);
    await all(...d.slice(0,3).map(x=>A.fade(x,.15,400)),A.fade(orf,0,500),...ms.map(m=>A.fade(m,0,400)));
    const mm=[0,1].map(i=>ftile(sv,xs[2]-80+i*160,440,'m'+(i+9)+'.avro',{w:140,h:44,size:13,hl:'new',icon:'list-checks'}));
    await all(...mm.map(m=>A.pop(m,300)));
    const lab=G(sv,0,0,0);txt(lab,xs[0],480,'snapshots 1 to 3 gone',{size:14,fill:C.umute});txt(lab,xs[1],480,'orphan deleted',{size:14,fill:C.umute});txt(lab,xs[2],500,'8 manifests → 2',{size:14,fill:C.umute});
    await A.fade(lab,1,300);
  }});

slide({id:'next',wl:330,title:'What\'s new, and what\'s next',
  sub:'Format v3 is in use today. Format v4 is being written into the spec now.',
  cap:'v3 adds deletion vectors, row lineage, default values, new types (variant, geometry and geography, nanosecond timestamps) and table encryption keys. v4 restructures the metadata for faster, smaller commits: an adaptive metadata tree whose root can point at data files directly, relative file paths, column-oriented stats and table constraints. It also stops new equality deletes. v4 is still being finalized, and older readers will not read v4 metadata.',
  async play(A){
    const v3=G(sv,0,0,0);rowlab(v3,40,50,'format v3: in use today',{size:19});await A.fade(v3,1,250);
    const F3=['deletion vectors','row lineage','default values','variant type','geometry / geography','nanosecond timestamps','table encryption keys'];
    const p3=F3.map((s,i)=>pill(sv,[170,390,600,815,250,560,880][i],[120,120,120,120,190,190,190][i],'check',s,{size:15,h:40}));
    for(const p of p3) await A.pop(p,180);
    const v4=G(sv,0,0,0);rowlab(v4,40,375,'format v4: still being finalized',{size:19,fill:C.hl});await A.fade(v4,1,250);
    const F4=['adaptive metadata tree','single-file commits','relative file paths','column-oriented stats','table constraints','no new equality deletes'];
    const p4=F4.map((s,i)=>{const p=pill(sv,[200,480,740,260,520,800][i],[430,430,430,495,495,495][i],null,s,{size:15,h:40});p.querySelector('rect').setAttribute('stroke-dasharray','6 6');return p;});
    for(const p of p4) await A.pop(p,200);
    const why=G(sv,0,0,0);txt(why,640,558,'aim: commits in seconds instead of minutes, which matters most for streaming',{size:16,w:800});await A.fade(why,1,300);
  }});

slide({id:'end',wl:380,berg:[1080,250,150],bergOp:.25,title:'Recap',
  sub:'An Iceberg table is a tree of immutable files plus one pointer that moves.',
  cap:'Small metadata on top, big data below. Everything in this deck (fast planning, safe commits, time travel, evolution, deletes and streaming) follows from those two ideas. Press R to replay, or ← to go back.',
  async play(A){
    const Cd=[['list-tree','A tree of immutable files','catalog → metadata → manifest list → manifests → data files'],['refresh-cw','One atomic pointer swap','every commit, every retry, every rollback'],['history','History comes free','snapshots give time travel, branches and isolation']];
    const cs=Cd.map(([ic,h,d],i)=>{const x=80+i*300;const g=G(sv,0,0,0);card(g,x,40,280,290);node(g,x+140,105,ic,null,{r:36,show:1});txt(g,x+28,58,String(i+1),{size:22,w:900,fill:C.acc});
      txt(g,x+140,180,h,{size:19,w:900});para(g,x+140,222,d,26,{size:15,dim:1});return g;});
    for(const c of cs) await A.pop(c,300);
    const lg=G(sv,0,0,0);['logo-iceberg','logo-spark','logo-trino','logo-flink','logo-snowflake','logo-kafka','logo-parquet'].forEach((l,i)=>node(lg,190+i*90,450,l,null,{r:28,isz:34,show:1,under:false}));
    await A.fade(lg,1,400);
    const repo=pill(sv,460,540,'code','github.com/gangtao/how_iceberg_works',{size:16,mono:1,h:40});await A.pop(repo);
  }});
