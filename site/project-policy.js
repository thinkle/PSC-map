/* Shared presentation rules: keep sidewalk investment comparisons distinct
   from other PSC work. These rules do not alter the source inventory. */
(function(root){
  const types={sidewalk:'New sidewalk',reconstruction:'Sidewalk rebuild',crossing:'Crossing',intersection:'Intersection',calming:'Traffic calming / speed',other:'Type needs review'};
  function typeOf(p){
    const t=String(p.project_type||'').toLowerCase();
    if(t.includes('reconstruction'))return 'reconstruction';
    if(t.includes('sidewalk'))return 'sidewalk';
    if(t.includes('intersection'))return 'intersection';
    if(t.includes('crossing'))return 'crossing';
    if(t.includes('speed')||t.includes('calming'))return 'calming';
    return 'other';
  }
  function statusOf(p){
    const s=String(p.status||'').trim();
    // Anything not yet in design, construction or completed is Proposed.
    // Complete Streets list membership is a separate field (planning_group).
    if(s==='Design Funded')return 'Design';
    return ['Design','Construction','Completed'].includes(s)?s:'Proposed';
  }
  const isRemoved=p=>p.status==='Remove';
  const isSidewalk=p=>['sidewalk','reconstruction'].includes(typeOf(p));
  const isRough=p=>String(p.trace_method||'').startsWith('whole road')&&p.analysis_scope!=='mapped_route';
  const scopeOf=p=>({sidewalk:'sidewalk',reconstruction:'rebuild',crossing:'crossings',intersection:'crossings',calming:'other',other:'other'}[typeOf(p)]);
  const comparable=p=>typeOf(p)==='sidewalk'&&!isRough(p)&&!p.needs_location&&(!p.is_candidate||p.analysis_scope==='mapped_route')&&!['Completed','Remove'].includes(p.status)
    // A split original list item overlaps its own open part; rank the part.
    &&!p.cs_split;
  function metric(p,key){
    if(!comparable(p))return null;
    const value=p[key];
    return value===undefined||value===null||value===''||!Number.isFinite(Number(value))?null:Number(value);
  }
  // Shown, not ranked: every mapped project displays its own counts
  // (completed work, crossings, rough extents), while metric() alone feeds
  // sorting, colouring and comparison. The fronting/connecting split is a
  // new-sidewalk idea, so other types show only their nearby-homes total.
  const SPLIT=['fronting_homes','connecting_homes','fronting_properties'];
  function shown(p,key){
    if(p.needs_location||isRemoved(p))return null;
    if(SPLIT.includes(key)&&!isSidewalk(p))return null;
    const value=p[key];
    return value===undefined||value===null||value===''||!Number.isFinite(Number(value))?null:Number(value);
  }
  function sortable(p,key){
    if(key!=='length_ft')return metric(p,key);
    if(!isSidewalk(p)||isRough(p))return null;
    const value=p.length_ft;
    return value==null||value===''||!Number.isFinite(Number(value))?null:Number(value);
  }
  const api={types,typeOf,statusOf,isRemoved,isSidewalk,isRough,scopeOf,comparable,metric,shown,sortable};
  root.PSCProjectPolicy=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);
