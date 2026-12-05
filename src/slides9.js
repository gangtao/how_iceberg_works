const ORDER=[
  ['Why',['cover','lake','problem','pain','fixes']],
  ['Basics',['idea','layers']],
  ['Anatomy',['catalog','metadata','manifestlist','manifest','datafiles','formats']],
  ['Reads',['readpath','prune-manifests','prune-files']],
  ['Writes',['commit','occ','isolation','reuse']],
  ['Time travel',['timeline','timetravel','branches','expire']],
  ['Evolution',['schema','hidden','partevo']],
  ['Deletes',['cow','mor','dv','choose']],
  ['Streaming',['stream-table','stream-sink','topic-table','cdc','streamhouse']],
  ['Upkeep',['compaction','housekeeping','next','end']]];
(()=>{const by={};SLIDES.forEach(s=>by[s.id]=s);const out=[];for(const [g,ids] of ORDER)for(const id of ids){const s=by[id];if(!s){console.warn('missing slide',id);continue;}s.group=g;out.push(s);}SLIDES.length=0;out.forEach(s=>SLIDES.push(s));})();
