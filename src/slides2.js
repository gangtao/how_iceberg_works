/* ===== Reads ===== */
slide({id:'readpath',wl:250,title:'Reading a table, step by step',
  sub:'A query walks down the tree and never lists a folder.',
  cap:'Catalog → current metadata file → current snapshot → its manifest list → the manifests that may match → only the data files that may match. After one catalog lookup, the planner reads three small metadata files, then only the data it needs.',
  async play(A){
    const q=pill(sv,1040,60,'search',"SELECT … WHERE ts = '12-03'",{k:'ink',mono:1,size:15});await A.pop(q);
    const S=[[150,95,'db.events','book-open','catalog'],[380,175,'v3.metadata.json','file-json','metadata'],[610,310,'snap-3.avro','list','manifest list'],[840,400,'m3.avro','list-checks','manifest'],[1070,500,'f8.parquet','file','data file']];
    const ghosts=G(sv,0,0,0);ftile(ghosts,840-180,400,'m1.avro',{w:150,show:1,icon:'list-checks'});ftile(ghosts,840-180,455,'m2.avro',{w:150,show:1,icon:'list-checks'});
    [[880,500],[880,552]].forEach(([x,y],i)=>ftile(ghosts,x,y,`f${i+5}.parquet`,{w:150,h:38,size:13,show:1}));
    ghosts.style.opacity=0;
    const ts=S.map(([x,y,s,ic],i)=>ftile(sv,x,y,s,{w:i===1?210:170,icon:ic}));
    const nums=S.map(([x,y],i)=>badge(sv,x-(i===1?105:85)-6,y-22,'acc',null,{r:14}));
    nums.forEach((b,i)=>txt(b,0,0,String(i+1),{size:15,w:900,fill:'#fff'}));
    const ls=S.map(([x,y,,,lab],i)=>{const g=G(sv,0,0,0);txt(g,x,y+(i<2?38:36),lab,{size:15,dim:1,w:800});return g;});
    const dot=G(sv,150,95,0);E('circle',{r:11,fill:C.hl,stroke:'#fff','stroke-width':3},dot);
    for(let i=0;i<S.length;i++){
      if(i>0){const [x0,y0]=S[i-1],[x1,y1]=S[i];const l=carr(sv,x0+60,y0+22,x1-40,y0+20,x1-70,y1-22,{sw:3});A.draw(l,420);await A.along(dot,[[x0,y0],[x1-60,y0+10],[x1,y1]],420);}
      else{await A.fade(dot,1,200);}
      await all(A.pop(ts[i],260),A.pop(nums[i],260),A.fade(ls[i],1,260));
      if(i===3)await A.fade(ghosts,.35,300);
    }
    const r=G(sv,0,0,0);bignum(r,170,420,'0',{size:58});txt(r,170,466,'folder listings',{size:17,dim:1});
    txt(r,420,420,'3',{size:58,w:900});txt(r,420,466,'small metadata files read',{size:17,dim:1});
    await all(A.fade(r,1,350),A.fade(dot,0,300));
  }});

slide({id:'prune-manifests',wl:220,title:'Skip 1: whole manifests, by partition',
  sub:'The manifest list says which partitions each manifest covers. Most never get opened.',
  cap:'With one manifest per day, a filter on the last three days opens 3 manifests out of 40. The engine learns this from one small file, the manifest list.',
  async play(A){
    const q=pill(sv,300,70,'search',"WHERE ts >= '2026-12-01'",{k:'ink',mono:1,size:16});await A.pop(q);
    const s=pill(sv,300,140,'list','checks each manifest\'s partition range',{size:15});await A.pop(s);
    const cnt=G(sv,0,0,0);const n=bignum(cnt,1040,90,'40',{size:60});txt(cnt,1040,145,'manifests to open',{size:17,dim:1});await A.fade(cnt,1,250);
    const d0=new Date(2026,9,25);const ms=[];
    for(let i=0;i<40;i++){const d=new Date(d0.getTime()+i*864e5);const lab=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      ms.push(ftile(sv,150+(i%10)*109,290+Math.floor(i/10)*68,lab,{w:98,h:44,size:14,icon:'list-checks',isz:16}));}
    for(let i=0;i<40;i+=10){for(let j=0;j<10;j++)A.pop(ms[i+j],200);await A.wait(160);}
    await A.wait(300);
    const keep=new Set([37,38,39]);
    const fades=[];for(let i=0;i<40;i++)if(!keep.has(i))fades.push(A.wait(i*18).then(()=>A.fade(ms[i],.18,300)));
    await all(...fades,A.count(n,40,3,1000));
    const hl=[37,38,39].map(i=>{const g=ms[i];const r=g.querySelector('rect');r.setAttribute('stroke',C.hl);r.setAttribute('stroke-width',3);return A.pulse(g,1.12);});
    await all(...hl);
    illus(sv);
  }});

slide({id:'prune-files',wl:220,title:'Skip 2: data files, by column stats',
  sub:'Inside the few manifests left, each file\'s min and max decide whether to read it.',
  cap:'A filter on a value column cannot use partitions, but min/max stats still rule out most files. Here 12 of 300 files can hold a match, so about 4% of the data is read.',
  async play(A){
    const q=pill(sv,300,70,'search','WHERE amount > 1000',{k:'ink',mono:1,size:16});await A.pop(q);
    const s=pill(sv,300,140,'list-checks','checks each file\'s min / max',{size:15});await A.pop(s);
    const cnt=G(sv,0,0,0);const n=bignum(cnt,900,90,'300',{size:60});txt(cnt,900,145,'files to read',{size:17,dim:1});
    const pc=bignum(cnt,1140,90,'100%',{size:60});txt(cnt,1140,145,'of the bytes',{size:17,dim:1});await A.fade(cnt,1,250);
    const cells=[];const keep=new Set([7,41,58,99,123,150,171,188,210,236,262,291]);
    const g=G(sv,0,0,0);
    for(let i=0;i<300;i++){const x=150+(i%30)*33,y=262+Math.floor(i/30)*30;const r=E('rect',{x,y,width:26,height:22,rx:5,fill:'rgba(191,227,247,.45)'},g);cells.push(r);}
    await A.fade(g,1,500);
    const fades=[];for(let c=0;c<30;c++){fades.push(A.wait(c*28).then(()=>{for(let r=0;r<10;r++){const i=r*30+c;if(!keep.has(i))cells[i].setAttribute('fill','rgba(191,227,247,.10)');else{cells[i].setAttribute('fill',C.hl);}}}));}
    await all(...fades,A.count(n,300,12,1000),A.count(pc,100,4,1000,v=>Math.round(v)+'%'));
    illus(sv);
  }});

/* ===== Writes ===== */
slide({id:'commit',wl:230,title:'A commit in five steps',
  sub:'Write new files bottom-up, then make them visible with one pointer swap.',
  cap:'Steps 1 to 4 only add files nobody can see yet. Step 5, the atomic swap in the catalog, makes the whole change visible at once. Until then every reader still sees v3; after it, everyone sees v4.',
  async play(A){
    const cat=ftile(sv,130,70,'db.events',{w:170,icon:'book-open',show:1});
    const v3=ftile(sv,340,165,'v3.metadata.json',{w:210,icon:'file-json',show:1});
    const s3=ftile(sv,340,290,'snap-3.avro',{w:170,icon:'list',show:1});
    const m1=ftile(sv,250,385,'m1.avro',{w:140,icon:'list-checks',show:1}),m2=ftile(sv,430,385,'m2.avro',{w:140,icon:'list-checks',show:1});
    const old=[170,300,430,560].map((x,i)=>ftile(sv,x,485,`f${i+1}.parquet`,{w:122,h:40,size:13,show:1}));
    const base=[[215,70,330,141],[340,187,340,266],[310,312,260,361],[370,312,420,361],[230,407,175,463],[270,407,300,463],[410,407,430,463],[450,407,555,463]].map(([a,b,c,d])=>{const l=arr(sv,a,b,c,d,{sw:3});l.setAttribute('opacity',.8);return l;});
    const rd=pill(sv,130,130,'eye','readers see v3',{size:14,h:34,show:1});
    const steps=['write data files','write a manifest','write a manifest list','write metadata v4','swap the pointer'];
    const sp=steps.map((s,i)=>pill(sv,1085,300+i*54,null,`${i+1}  ${s}`,{w:290,size:15,h:40}));
    /* each step appears when it starts; the current one is outlined, earlier ones go back to plain */
    const on=async i=>{if(i){const r0=sp[i-1].querySelector('rect');r0.setAttribute('stroke',sp[i-1]._st);r0.setAttribute('stroke-width',1.6);}
      const r=sp[i].querySelector('rect');sp[i]._st=r.getAttribute('stroke');r.setAttribute('stroke',C.hl);r.setAttribute('stroke-width',3);await A.pop(sp[i],260);};
    // 1 data files
    await on(0);const f7=ftile(sv,720,485,'f7.parquet',{w:122,h:40,size:13,hl:'new'}),f8=ftile(sv,860,485,'f8.parquet',{w:122,h:40,size:13,hl:'new'});
    await A.pop(f7);await A.pop(f8);await A.wait(700);
    // 2 manifest
    await on(1);const m3=ftile(sv,790,385,'m3.avro',{w:140,icon:'list-checks',hl:'new'});await A.pop(m3);
    await all(A.draw(arr(sv,770,407,725,463,{c:'hl',sw:3}),250),A.draw(arr(sv,810,407,855,463,{c:'hl',sw:3}),250));await A.wait(700);
    // 3 manifest list (reuses m1, m2)
    await on(2);const s4=ftile(sv,690,290,'snap-4.avro',{w:170,icon:'list',hl:'new'});await A.pop(s4);
    await all(A.draw(arr(sv,620,300,330,375,{c:'hl',sw:2.5,dash:'5 7'}),400),A.draw(arr(sv,650,312,500,370,{c:'hl',sw:2.5,dash:'5 7'}),400),A.draw(arr(sv,720,312,775,361,{c:'hl',sw:3}),300));await A.wait(700);
    // 4 metadata
    await on(3);const v4=ftile(sv,690,165,'v4.metadata.json',{w:210,icon:'file-json',hl:'new'});await A.pop(v4);
    await A.draw(arr(sv,690,187,690,266,{c:'hl',sw:3}),300);
    await A.wait(900);
    // 5 swap
    await on(4);
    await A.fade(base[0],0,250);const nl=carr(sv,215,62,500,40,600,143,{c:'hl'});await A.draw(nl,450);
    await A.pulse(cat,1.1);
    const t=rd.querySelector('text');await A.fade(rd,0,150);t.textContent='readers see v4';await A.fade(rd,1,200);
    const ok=badge(sv,800,143,'ok','check',{r:14});await A.pop(ok);
  }});

slide({id:'occ',wl:520,title:'Two writers at once: optimistic concurrency',
  sub:'No locks while writing. The pointer swap is a compare-and-swap, and the loser retries.',
  cap:'Both writers start from v3. A swaps first. B\'s swap expects v3 but finds v4, so it fails. B checks that A did not touch the same data, rebuilds its metadata on top of v4 and swaps again. Data files are never rewritten for a retry.',
  async play(A){
    const cat=node(sv,640,84,'book-open','catalog',{r:44,ly:18});await A.pop(cat);
    const cur=pill(sv,640,185,null,'current: v3',{k:'ink',size:17,w:170});await A.pop(cur);
    const setCur=async s=>{const t=cur.querySelector('text');await A.fade(cur,.2,150);t.textContent=s;await A.fade(cur,1,200);await A.pulse(cur,1.1);};
    const wa=node(sv,180,300,'pen-line','writer A',{r:38}),wb=node(sv,1100,300,'pen-line','writer B',{r:38});
    await all(A.pop(wa),A.pop(wb));
    const ra=carr(sv,600,110,300,120,200,252,{dash:'3 8',sw:3}),rb=carr(sv,680,110,980,120,1080,252,{dash:'3 8',sw:3});
    await all(A.draw(ra,400),A.draw(rb,400));
    const ba=pill(sv,180,390,null,'base v3',{size:14,h:32}),bb=pill(sv,1100,390,null,'base v3',{size:14,h:32});
    await all(A.pop(ba),A.pop(bb));
    await all(A.fade(ra,0,250),A.fade(rb,0,250));
    // both write metadata
    const ma=ftile(sv,370,300,'v4 (A)',{w:130,icon:'file-json',hl:'new',mono:false}),mb=ftile(sv,910,300,'v4 (B)',{w:130,icon:'file-json',hl:'new',mono:false});
    await all(A.pop(ma),A.pop(mb));
    // A swaps first
    const ca=carr(sv,380,276,460,190,555,178,{c:'hl'});const la=pill(sv,430,225,null,'swap if still v3',{size:13,h:30});
    await all(A.draw(ca,400),A.pop(la));
    const okA=badge(sv,560,140,'ok','check',{r:16});await A.pop(okA);await setCur('current: v4');
    // B fails
    const cb=carr(sv,900,276,820,190,725,178,{c:'bad'});const lb=pill(sv,850,225,null,'swap if still v3',{size:13,h:30});
    await all(A.draw(cb,400),A.pop(lb));
    const xb=badge(sv,720,140,'del','x',{r:16});await A.pop(xb);
    const f=pill(sv,1100,450,'triangle-alert','found v4: retry',{k:'bad',size:14,h:34});await A.pop(f);
    await A.wait(500);
    await all(A.fade(cb,0,250),A.fade(lb,0,250),A.fade(xb,0,250));
    const chk=pill(sv,880,410,'search','did A change my rows? no',{size:14,h:34});await A.pop(chk);
    const mb2=ftile(sv,910,350,'v5 (B on v4)',{w:170,icon:'file-json',hl:'new',mono:false});await A.fade(mb,.3,200);await A.pop(mb2);
    const cb2=carr(sv,880,326,800,190,720,178,{c:'hl'});const lb2=pill(sv,820,250,null,'swap if still v4',{size:13,h:30});
    await all(A.draw(cb2,400),A.pop(lb2));
    const okB=badge(sv,720,140,'ok','check',{r:16});await A.pop(okB);await setCur('current: v5');
    const n=G(sv,0,0,0);bignum(n,640,300,'1 retry',{size:40});txt(n,640,336,'0 data files rewritten',{size:16,dim:1});await A.fade(n,1,300);
    const sb=seabed(sv,562,8);await A.fade(sb,1,400);
  }});

slide({id:'isolation',wl:300,title:'Readers never see half a change',
  sub:'A query reads one snapshot from start to end, while writers keep committing.',
  cap:'The long query started on snapshot 3 and reads only snapshot 3\'s files, even after snapshots 4 and 5 land. New queries pick up snapshot 5. This is snapshot isolation, and it needs no read locks.',
  async play(A){
    const T=[[260,'snapshot 3'],[640,'snapshot 4'],[1020,'snapshot 5']];
    const tl=E('line',{x1:200,y1:80,x2:1080,y2:80,stroke:C.ice,'stroke-width':4,'stroke-linecap':'round',opacity:0});
    const dots=T.map(([x,l])=>{const g=G(sv,x,80,0);E('circle',{r:16,fill:'#fff',stroke:C.acc,'stroke-width':4},g);txt(g,0,34,l,{size:16,at:114});return g;});
    await A.fade(tl,1,300);await A.pop(dots[0]);
    const old=[170,320,470].map((x,i)=>ftile(sv,x,430,`f${i+1}.parquet`,{w:136,h:40,size:13}));
    for(const o of old) A.pop(o,220);
    // long query bar
    const bar=G(sv,0,0,0);E('rect',{x:200,y:180,width:880,height:44,rx:22,fill:'#fff',stroke:C.ice,'stroke-width':2},bar);
    const prog=E('rect',{x:200,y:180,width:0,height:44,rx:22,fill:'#CDE6F7'},bar);
    txt(bar,220,202,'long query, pinned to snapshot 3',{a:'start',size:16});
    await A.fade(bar,1,300);
    const rl=old.map((o,i)=>arr(sv,240+i*40,226,[170,320,470][i],408,{sw:2.5,c:'acc'}));
    for(const l of rl) A.draw(l,300);
    const grow=A.tw(5200,p=>prog.setAttribute('width',880*p));
    await A.wait(900);
    await A.pop(dots[1]);const n4=[680,830].map((x,i)=>ftile(sv,x,430,`f${i+4}.parquet`,{w:136,h:40,size:13,hl:'new'}));for(const f of n4) A.pop(f,240);
    await A.wait(1200);
    await A.pop(dots[2]);const n5=[980,1130].map((x,i)=>ftile(sv,x,430,`f${i+6}.parquet`,{w:136,h:40,size:13,hl:'new'}));for(const f of n5) A.pop(f,240);
    await grow;
    const ok=pill(sv,640,515,'circle-check','consistent answer from snapshot 3',{k:'ok',size:16});await A.pop(ok);
    const nq=pill(sv,1020,250,'search','a new query sees snapshot 5',{size:14,h:34});await A.pop(nq);
  }});

slide({id:'reuse',wl:230,title:'Why commits are cheap',
  sub:'A new snapshot reuses every manifest that did not change, and writes only what is new.',
  cap:'Appending one file writes one data file, one manifest, one manifest list and one metadata file. The old manifests are shared by both snapshots, so commit cost depends on the change, not on the size of the table.',
  async play(A){
    const v3=ftile(sv,330,150,'v3.metadata.json',{w:210,icon:'file-json'}),v4=ftile(sv,800,150,'v4.metadata.json',{w:210,icon:'file-json',hl:'new'});
    const s3=ftile(sv,330,290,'snap-3.avro',{w:170,icon:'list'}),s4=ftile(sv,800,290,'snap-4.avro',{w:170,icon:'list',hl:'new'});
    const m1=ftile(sv,250,400,'m1.avro',{w:140,icon:'list-checks'}),m2=ftile(sv,450,400,'m2.avro',{w:140,icon:'list-checks'}),m3=ftile(sv,800,400,'m3.avro',{w:140,icon:'list-checks',hl:'new'});
    const fs=[170,300,430,560].map((x,i)=>ftile(sv,x,500,`f${i+1}.parquet`,{w:122,h:40,size:13}));
    const f7=ftile(sv,800,500,'f7.parquet',{w:122,h:40,size:13,hl:'new'});
    await A.pop(v3);await A.draw(arr(sv,330,172,330,266),250);await A.pop(s3);
    await all(A.draw(arr(sv,300,312,255,376),250),A.draw(arr(sv,360,312,445,376),250));await all(A.pop(m1),A.pop(m2));
    for(const f of fs) A.pop(f,200);await A.wait(300);
    for(const [a,b] of [[230,175],[270,300],[430,430],[470,555]])A.draw(arr(sv,a,422,b,478,{sw:2.5,noarrow:1}),200);
    await A.wait(400);
    await A.pop(f7);await A.pop(m3);await A.draw(arr(sv,800,422,800,478,{c:'hl',sw:3}),200);
    await A.pop(s4);
    await all(A.draw(arr(sv,740,300,330,385,{c:'hl',sw:2.5,dash:'5 7'}),450),A.draw(arr(sv,760,310,525,392,{c:'hl',sw:2.5,dash:'5 7'}),450),A.draw(arr(sv,800,312,800,376,{c:'hl',sw:3}),300));
    const sh=pill(sv,560,345,'link','shared',{size:14,h:32});await A.pop(sh);
    await A.pop(v4);await A.draw(arr(sv,800,172,800,266,{c:'hl'}),250);
    const P=G(sv,0,0,0);bignum(P,1110,95,'4',{size:60});txt(P,1110,145,'files written',{size:17,dim:1});
    txt(P,1110,300,'0',{size:60,w:900});txt(P,1110,350,'files rewritten',{size:17,at:350});await A.fade(P,1,350);
  }});
