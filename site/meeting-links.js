/* Stable, shareable project sets. Tolerate duplicates and malformed input. */
(function(root){
  const valid=id=>/^(PSC-\d{3}[A-Z]?|NEW-\d+)$/.test(id);
  function parse(hash,known,aliases={}){
    const allowed=known?new Set(known):null,out=[];
    for(const value of String(hash||'').replace(/^#/,'').split(/[&,]/)){
      let id;try{id=decodeURIComponent(value).trim().toUpperCase();}catch{continue;}
      id=aliases[id]||id;
      if(valid(id)&&(!allowed||allowed.has(id))&&!out.includes(id))out.push(id);
    }
    return out;
  }
  function serialize(ids){const values=parse([...ids].join('&'));return values.length?'#'+values.join('&'):'';}
  function serializeSelection(ids){
    const hash=serialize(ids);
    return hash?'#selected='+hash.slice(1):'';
  }
  function parseView(hash,known,aliases){
    const explicit=String(hash).startsWith('#selected=');
    const ids=parse(explicit?hash.slice('#selected='.length):hash,known,aliases);
    return {ids,selection:explicit||ids.length>1};
  }
  root.PSCMeetingLinks={parse,serialize,serializeSelection,parseView};
  if(typeof module!=='undefined')module.exports=root.PSCMeetingLinks;
})(globalThis);
