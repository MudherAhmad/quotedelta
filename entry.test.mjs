import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
test('built HTML live edit recomputes review and blocks invalid and duplicate input',()=>{
 const script=fs.readFileSync(new URL('index.html',import.meta.url),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
 class E{children=[];attrs={};events={};textContent='';append(...a){this.children.push(...a)} replaceChildren(...a){this.children=a} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.events[k]=v} focus(){}}
 const ns=Object.fromEntries(['scenarios','lead','summary','lines','forms','editnote'].map(id=>[id,new E()]));
 const byId=(id,n)=>n.id===id?n:n.children.map(c=>byId(id,c)).find(Boolean);
 const get=id=>ns[id]||byId(id,ns.forms);
 vm.runInNewContext(script,{document:{createElement:()=>new E(),getElementById:get}});
 assert.equal(ns.editnote.hidden,true);
 const evidence=card=>card.children[0].children.map(x=>x.textContent).join(' ');
 assert.match(evidence(ns.lines.children.at(-1)),/A-104/);
 assert.doesNotMatch(evidence(ns.lines.children[2]),/A-104/);
 const n=get('invoice-1-price');n.value='195.00';n.events.input();assert.equal(ns.editnote.hidden,false);assert.equal(ns.summary.children[4].children[0].textContent,0);
 const metrics=()=>ns.summary.children.map(x=>x.children[0].textContent);
 n.value='245.50';n.events.input();const dot=metrics();assert.equal(dot[4],1);
 assert.equal(dot[0],new Intl.NumberFormat('en-SE',{style:'currency',currency:'SEK'}).format(101));
 n.value='245,50';n.events.input();assert.deepEqual(metrics(),dot);
 for(const invalid of ['1.555','1,000','1.000,00','1,000.00','1 000,00','-1,20','245.','245,','90071992547409,92']){
  n.value=invalid;n.events.input();assert.match(ns.summary.children[0].textContent,/paused/);assert.equal(ns.lines.children.length,0);
 }
 n.value='245.00';n.events.input();assert.equal(ns.summary.children[4].children[0].textContent,1);
 const id=get('invoice-1-id');id.value='oil';id.events.input();assert.match(ns.summary.children[0].textContent,/Duplicate/);
 get('invoice-add').events.click();assert.ok(get('invoice-3-id'));
 ns.scenarios.children[1].events.click();assert.equal(ns.summary.children[4].children[0].textContent,0);
 assert.equal(ns.scenarios.children.length,4);
 const sameTotal=ns.scenarios.children[3];assert.equal(sameTotal.textContent,'Same total, different work');
 sameTotal.events.click();assert.equal(sameTotal.attrs['aria-pressed'],'true');
 const kr=n=>new Intl.NumberFormat('en-SE',{style:'currency',currency:'SEK'}).format(n);
 assert.deepEqual(metrics(),[kr(200),kr(0),kr(1200),kr(1200),1]);
 assert.match(evidence(ns.lines.children[1]),/Removed/);
 assert.match(evidence(ns.lines.children[2]),/No complete matching record/);
 ns.scenarios.children[0].events.click();assert.deepEqual(metrics(),[kr(100),'+'+kr(345),kr(1835),kr(2180),1]);
});


