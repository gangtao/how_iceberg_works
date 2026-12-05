/* Language: English by default, Chinese with ?lang=zh (or the 中文 button, remembered per browser). */
let LANG='en';
try{const q=new URLSearchParams(location.search).get('lang');LANG=q||localStorage.getItem('deck-lang')||'en';}catch(e){}
if(LANG!=='zh')LANG='en';
document.documentElement.lang=LANG==='zh'?'zh-CN':'en';
const ZH=__ZH__;
/* patterns for numbers that are built while animating */
const ZH_DAY={Mon:'周一',Tue:'周二',Wed:'周三',Thu:'周四',Fri:'周五'};
const ZH_RE=[
  [/^snapshot (\d+)$/,'快照 $1'],[/^row group (\d+)$/,'行组 $1'],[/^current: (v\d+)$/,'当前：$1'],
  [/^(Mon|Tue|Wed|Thu|Fri) (\d\d:\d\d)$/,(m,d,t)=>ZH_DAY[d]+' '+t]];
function T(s){
  if(LANG!=='zh'||s==null)return s;s=String(s);const k=s.trim();if(k!==s&&Object.prototype.hasOwnProperty.call(ZH,k))return ZH[k];
  if(Object.prototype.hasOwnProperty.call(ZH,s))return ZH[s];
  for(const [re,r] of ZH_RE)if(re.test(s))return s.replace(re,r);
  return s;}
/* every SVG label goes through T(), including numbers and labels set during animation */
{const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
  Object.defineProperty(SVGTextElement.prototype,'textContent',{get(){return d.get.call(this);},set(v){d.set.call(this,T(v));},configurable:true});}
/* rough text width: CJK glyphs are about 1em wide, Latin about 0.56em */
function textW(s,size){let w=0;for(const ch of String(s))w+=/[　-鿿＀-￯]/.test(ch)?1:0.56;return w*size;}
