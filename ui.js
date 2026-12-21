const fmt=new Intl.NumberFormat('en-SE',{style:'currency',currency:'SEK'});
const money=n=>fmt.format(n/100);
const $=id=>document.getElementById(id);
function make(tag,content='',cls){const e=document.createElement(tag);e.textContent=content;if(cls)e.className=cls;return e;}
let state;
function draw(){
 try{
  const converted=Object.fromEntries(Object.entries(state).map(([k,rs])=>[k,rs.map(x=>{
   if(!/^\d+$/.test(x.qty))throw Error('Use whole quantities.');
   const price=/^(\d+)(?:[.,](\d{1,2}))?$/.exec(x.price);
   if(!price||price[0]!==x.price)throw Error('Enter prices like 245.50 or 245,50, with up to two decimals and no thousands separators.');
   const [,whole,fraction='']=price;
   const unit=Number(whole)*100+Number(fraction.padEnd(2,'0'));
   if(!Number.isSafeInteger(unit))throw Error('Price is too large.');
   return {...x,id:x.id.trim(),label:x.label.trim(),qty:Number(x.qty),unit};
  })]));
  const r=reconcile(converted.quote,converted.invoice,converted.approvals);
  const metrics=[['Increase to review',money(r.unresolved)+(r.unallocated?' + unresolved amount':'')],['Net difference',(r.delta>0?'+':'')+money(r.delta)],['Original quote',money(r.quoted)],['Final invoice',money(r.final)],['Needs a question',r.review]];
  $('summary').replaceChildren(...metrics.map(([label,value],idx)=>{const box=make('div','',idx===0?'metric primary':'metric');box.append(make('strong',value),make('span',label));if(idx===0)box.append(make('small','No matching record in provided approvals'));return box}));
  $('lines').replaceChildren(...r.rows.map(row=>{
   const card=make('article','',row.review?'review':'');
   const left=make('div'),right=make('div','','amount');
   const reason=row.scopeConflict?'Description changed for same ID · confirm scope before allocating an amount':row.recordConflict?'Provided approval conflicts with this line · confirm before allocating an amount':row.approval?'Matching approval: '+row.approval.qty+' unit(s) · '+money(row.approval.unit)+' each':row.amount===null?'Quantity and price both changed · amount needs itemized confirmation':row.review?'No complete matching record in provided approvals · '+money(row.amount)+' for review'+(row.partial?' · '+row.partial+' approved unit(s) evidenced':''):row.kind==='Removed'?'Not charged':row.kind==='Unchanged'?'Matches original quote':'No additional amount flagged';
   left.append(make('strong',row.label),make('p',row.kind+' · '+reason,'label')); const ref=(!row.scopeConflict&&!row.recordConflict)&&(row.approval?.ref||row.partialApproval?.ref); if(ref)left.append(make('small','Supplied reference: '+ref));
   const show=x=>x?x.qty+' × '+money(x.unit):'—';
   right.append(make('p',show(row.before)+' → '+show(row.after)),make('small',row.delta===0?'Net unchanged':(row.delta>0?'+':'')+money(row.delta)));
   card.append(left,right);return card;
  }));
 }catch(e){$('summary').replaceChildren(make('p','Calculation paused: '+e.message,'error'));$('lines').replaceChildren();}
}
function note(on){if($('editnote'))$('editnote').hidden=!on;}
function editor(focus){
 $('forms').replaceChildren(...Object.entries(state).map(([key,rows])=>{
  const fieldset=make('fieldset');fieldset.append(make('legend',({quote:'Original quote',invoice:'Final invoice',approvals:'Approval records'})[key]));
  rows.forEach((row,i)=>{
   const fields=make('div','','fields');
   for(const [prop,title] of [['id','Line ID'],['label','Description'],['qty','Quantity'],['price','SEK each'],...(key==='approvals'?[['ref','Reference (optional)']]:[])]){
    const label=make('label',title), input=make('input');input.value=row[prop]??'';input.id=key+'-'+i+'-'+prop;
    if(prop==='qty'||prop==='price')input.inputMode=prop==='qty'?'numeric':'decimal';
    input.addEventListener('input',()=>{row[prop]=input.value;note(true);draw();});label.append(input);fields.append(label);
   }
   const del=make('button','Remove');del.type='button';del.setAttribute('aria-label','Remove '+key+' row '+(i+1));del.addEventListener('click',()=>{rows.splice(i,1);note(true);editor(key+'-add');draw()});fields.append(del);fieldset.append(fields);
  });
  const add=make('button','Add line');add.type='button';add.id=key+'-add';add.setAttribute('aria-label','Add '+key+' line');add.addEventListener('click',()=>{rows.push({id:'',label:'',qty:'1',price:'0'});note(true);editor(key+'-'+(rows.length-1)+'-id');draw();});fieldset.append(add);return fieldset;
 }));
 if(focus) $(focus)?.focus();
}
function load(index){
 const f=fixtures[index];
 state=Object.fromEntries(['quote','invoice','approvals'].map(k=>[k,f[k].map(a=>({...a,qty:String(a.qty),price:(a.unit/100).toFixed(2)}))]));
 for(const [i,b] of [...$('scenarios').children].entries())b.setAttribute('aria-pressed',String(i===index));
 $('lead').textContent=f.lead+' Choosing another example resets edits.';
 note(false);editor();draw();
}
fixtures.forEach((f,i)=>{const b=make('button',f.name);b.type='button';b.addEventListener('click',()=>load(i));$('scenarios').append(b);});
load(0);



