function total(line) {
 const n=line.qty*line.unit;
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(line.qty)||!Number.isSafeInteger(line.unit)||line.qty<1||line.unit<0) throw new RangeError('Invalid quantity or price');
 return n;
}
export function reconcile(quote, invoice, approvals=[]){
 const map=rows=>new Map(rows.map(r=>[r.id,r]));
 for (const a of approvals) { total(a); if(a.status && a.status!=="approved") throw Error("Unsupported approval status"); }
 if([...quote,...invoice,...approvals].some(a=>!a.id||!a.label)) throw Error("ID and label required");
 const q=map(quote), i=map(invoice);
 if(q.size!==quote.length||i.size!==invoice.length) throw Error('Duplicate line ID');
 const rows=[...new Set([...q.keys(),...i.keys()])].map(id=>{
  const before=q.get(id),after=i.get(id), from=before?total(before):0,to=after?total(after):0;
  let kind=!before?'Added':!after?'Removed':before.qty!==after.qty||before.unit!==after.unit||before.label!==after.label?'Changed':'Unchanged';
  const same=after?approvals.filter(a=>a.id===id&&a.unit===after.unit&&a.label===after.label):[];
  const approval=after&&same.find(a=>a.qty===after.qty);
  const partial=after&&(!before||before.unit===after.unit)?Math.max(0,...same.filter(a=>a.qty<after.qty).map(a=>a.qty)):0;
  const partialApproval=partial?same.find(a=>a.qty===partial):undefined;
  let amount=0;
  if(after && !approval && kind==='Added') amount=(after.qty-partial)*after.unit;
  if(after && !approval && kind==='Changed'){
   if(before.unit===after.unit) amount=Math.max(0,after.qty-Math.max(partial,before.qty))*after.unit;
   else if(before.qty===after.qty) amount=Math.max(0,to-from);
   else amount=null;
  }
  const scopeConflict=!!(before&&after&&before.label!==after.label);
  const recordConflict=!!(after&&kind==="Unchanged"&&!approval&&approvals.some(a=>a.id===id));
  if(scopeConflict||recordConflict) amount=null;
  const review=scopeConflict||recordConflict||!!after&&kind!=='Unchanged'&&!approval&&(amount===null||amount>0||(before?.qty!==after.qty&&before?.unit!==after.unit));
  return {id,label:(after||before).label,before,after,from,to,delta:to-from,kind,approval,partial,amount,review,partialApproval,scopeConflict,recordConflict};
 });
 const add=(a,b)=>{if(!Number.isSafeInteger(a+b))throw RangeError('Total is too large');return a+b};
 const quoted=rows.reduce((n,r)=>add(n,r.from),0), final=rows.reduce((n,r)=>add(n,r.to),0), review=rows.filter(r=>r.review).length;
 return {rows,quoted,final,delta:final-quoted,review, unresolved:rows.reduce((n,r)=>add(n,r.amount??0),0), unallocated:rows.some(r=>r.amount===null)};
}
const line=(id,label,qty,kr)=>({id,label,qty,unit:kr*100});
const quote=[line('oil','Oil & filter service',1,995),line('check','Seasonal inspection',1,450),line('wiper','Wiper blades',2,195)];
const alignment=line('align','Wheel alignment',1,695);
const approval={...alignment,ref:'A-104 · Customer approved'};
const unchangedService=line('oil','Oil & filter service',1,1000);
export const fixtures=[
 {key:'review',name:'Needs a review',lead:'One change matches an approval. One price does not.',quote,invoice:[quote[0],line('wiper','Wiper blades',2,245),alignment],approvals:[approval]},
 {key:'match',name:'All changes approved',lead:'The approval records match the final quantities and prices.',quote,invoice:[quote[0],line('wiper','Wiper blades',2,245),alignment],approvals:[approval,{...line('wiper','Wiper blades',2,245),ref:'A-105 · Customer approved'}]},
 {key:'quantity',name:'Quantity mismatch',lead:'Approval for one unit does not cover two.',quote,invoice:[...quote,line('align','Wheel alignment',2,695)],approvals:[approval]},
 {key:'same-total',name:'Same total, different work',lead:'Both totals are 1,200 SEK. The inspection was removed, but a battery test at the same price has no matching approval.',quote:[unchangedService,line('check','Seasonal inspection',1,200)],invoice:[unchangedService,line('battery','Battery test',1,200)],approvals:[]},
];




