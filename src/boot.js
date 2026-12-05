/* Deck navigation: section bar, keyboard, replay, auto-play, #hash deep links. */
(()=>{
  const groups=[];SLIDES.forEach((s,i)=>{let g=groups.find(x=>x.name===s.group);if(!g){g={name:s.group,idx:[]};groups.push(g);}g.idx.push(i);});
  const nav=document.getElementById('nav'), seen=new Set();
  groups.forEach(g=>{const b=document.createElement('button');b.className='grp';b.innerHTML=`<b>${T(g.name)}</b><span class="dots">${g.idx.map(i=>`<i data-i="${i}"></i>`).join('')}</span>`;b.onclick=e=>{const t=e.target.closest('i');go(t?+t.dataset.i:g.idx[0]);};g.el=b;nav.appendChild(b);});
  let cur=-1, RUN=null, auto=false, autoTimer=null;
  window.__deck={done:false,count:SLIDES.length};
  function go(i,force){
    i=Math.max(0,Math.min(SLIDES.length-1,i));
    if(i===cur&&!force)return;cur=i;seen.add(i);
    clearTimeout(autoTimer);
    if(RUN)RUN.alive=false;
    if(PAUSED)setPause(false);
    const S=SLIDES[i];
    document.getElementById('num').textContent=String(i+1).padStart(2,'0')+' / '+SLIDES.length;
    document.querySelector('.head').style.display=S.nohead?'none':'';
    document.getElementById('ttl').textContent=T(S.title);
    document.getElementById('sub').textContent=T(S.sub||'');
    document.getElementById('cap').textContent=T(S.cap||'');
    groups.forEach(g=>g.el.classList.toggle('on',g.idx.includes(i)));
    nav.querySelectorAll('i').forEach(d=>{const k=+d.dataset.i;d.classList.toggle('on',k===i);d.classList.toggle('seen',seen.has(k));});
    if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
    sv.innerHTML='';defs();scene(S.wl??200,{berg:S.berg,bergOp:S.bergOp,iso:S.iso});
    const A=RUN=new Run();window.__deck.done=false;
    S.play(A).then(()=>{if(!A.alive)return;window.__deck.done=true;if(auto&&cur<SLIDES.length-1)A.wait(2600).then(()=>{if(A.alive&&auto)go(cur+1);},()=>{});})
      .catch(e=>{if(e!==ABORT)console.error(e);});
  }
  addEventListener('unhandledrejection',e=>{if(e.reason===ABORT)e.preventDefault();});
  window.__go=go;
  document.getElementById('prev').onclick=()=>go(cur-1);
  document.getElementById('next').onclick=()=>go(cur+1);
  document.getElementById('replay').onclick=()=>go(cur,true);
  const ab=document.getElementById('auto'), pb=document.getElementById('pause');
  function setPause(p){setPaused(p);pb.textContent=T(PAUSED?'Resume':'Pause');pb.classList.toggle('on',PAUSED);document.body.classList.toggle('paused',PAUSED);}
  pb.onclick=()=>setPause(!PAUSED);
  ['replay','auto','pause'].forEach(id=>{const e=document.getElementById(id);e.textContent=T(e.textContent);});
  const hint=document.querySelector('.ctl .hint');if(hint)hint.textContent=T(hint.textContent);
  const lb=document.getElementById('lang');if(!Object.keys(ZH).length)lb.style.display='none';lb.textContent=LANG==='zh'?'EN':'中文';
  const relabel=()=>{lb.textContent=LANG==='zh'?'EN':'中文';document.getElementById('replay').textContent=T('Replay');ab.textContent=T('Auto-play: '+(auto?'on':'off'));pb.textContent=T(PAUSED?'Resume':'Pause');if(hint)hint.textContent=T('Keys: ← → to move, P to pause, R to replay');groups.forEach(g=>{g.el.querySelector('b').textContent=T(g.name);});document.documentElement.lang=LANG==='zh'?'zh-CN':'en';};
  lb.onclick=()=>{LANG=LANG==='zh'?'en':'zh';try{localStorage.setItem('deck-lang',LANG);}catch(e){}relabel();go(cur,true);};
  ab.onclick=()=>{auto=!auto;ab.textContent=T('Auto-play: '+(auto?'on':'off'));if(auto&&window.__deck.done)go(cur+1);};
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();go(cur+1);}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(cur-1);}else if(e.key==='r'||e.key==='R')go(cur,true);else if(e.key==='p'||e.key==='P')setPause(!PAUSED);else if(e.key==='Home')go(0);else if(e.key==='End')go(SLIDES.length-1);});
  let sx=null;sv.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});sv.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(cur+(dx<0?1:-1));sx=null;});
  const q=new URLSearchParams(location.search);if(q.get('speed'))SPEED=+q.get('speed');
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1));if(n)go(n-1);});
  go((parseInt(location.hash.slice(1))||1)-1);
})();
