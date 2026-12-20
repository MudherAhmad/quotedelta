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
 n.value='1.555';n.events.input();assert.match(ns.summary.children[0].textContent,/paused/);assert.equal(ns.lines.children.length,0);
 n.value='245.00';n.events.input();assert.equal(ns.summary.children[4].children[0].textContent,1);
 const id=get('invoice-1-id');id.value='oil';id.events.input();assert.match(ns.summary.children[0].textContent,/Duplicate/);
 get('invoice-add').events.click();assert.ok(get('invoice-3-id'));
 ns.scenarios.children[1].events.click();assert.equal(ns.summary.children[4].children[0].textContent,0);
});


