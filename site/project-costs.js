(function(root){
  function estimate(p,record,rate){
    if(!record?.scope_mismatch&&Number.isFinite(record?.estimate)&&record.estimate>0)return {amount:record.estimate,basis:'source'};
    if(!root.PSCProjectPolicy.comparable({...p,is_candidate:false})||!Number.isFinite(rate)||rate<=0||!Number.isFinite(Number(p.length_ft))||Number(p.length_ft)<=0)return null;
    return {amount:Number(p.length_ft)/5280*rate,basis:'assumption'};
  }
  function compare(a,b,value){
    const x=value(a),y=value(b),valid=n=>Number.isFinite(n)&&n>=0;
    return valid(x)&&valid(y)?x-y||a.psc_id.localeCompare(b.psc_id):valid(x)?-1:valid(y)?1:a.psc_id.localeCompare(b.psc_id);
  }
  root.PSCCosts={estimate,compare};if(typeof module!=='undefined')module.exports=root.PSCCosts;
})(globalThis);
