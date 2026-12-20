import assert from 'node:assert/strict';
import test from 'node:test';
import {reconcile,fixtures} from './core.mjs';
test('exact quote, final and delta',()=>{let r=reconcile(fixtures[0].quote,fixtures[0].invoice,fixtures[0].approvals);assert.deepEqual([r.quoted,r.final,r.delta,r.review],[183500,218000,34500,1]);});
test('all four kinds classified correctly',()=>{let r=reconcile(fixtures[0].quote,fixtures[0].invoice,fixtures[0].approvals);assert.deepEqual(r.rows.map(x=>x.kind),['Unchanged','Removed','Changed','Added']);});
test('exact amount and quantity approval clears review only for that line',()=>{let f=fixtures[1];assert.equal(reconcile(f.quote,f.invoice,f.approvals).review,0);});
test('approval for one unit does not approve two',()=>{let f=fixtures[2];assert.equal(reconcile(f.quote,f.invoice,f.approvals).rows.at(-1).review,true);});
test('rejects duplicate IDs, unsafe arithmetic and negative amounts',()=>{let f=fixtures[0];assert.throws(()=>reconcile([f.quote[0],f.quote[0]],[]),/Duplicate/);assert.throws(()=>reconcile([],[{id:'a',label:'a',qty:2,unit:Number.MAX_SAFE_INTEGER}]),RangeError);assert.throws(()=>reconcile([],[{id:'a',label:'a',qty:1,unit:-1}]),RangeError);});

const row=(qty,unit,id='x')=>({id,label:id,qty,unit});
test('net 34500 and known unresolved 10000 are distinct',()=>{const f=fixtures[0],r=reconcile(f.quote,f.invoice,f.approvals);assert.deepEqual([r.delta,r.unresolved,r.unallocated],[34500,10000,false]);});
test('one approved 800 SEK unit does not cover two, and duplicate records do not sum',()=>{const a=row(1,80000); const r=reconcile([a],[row(2,80000)],[a,a]);assert.deepEqual([r.delta,r.unresolved,r.review],[80000,80000,1]);});
test('same total at a different quantity and price needs allocation review',()=>{const r=reconcile([row(1,80000)],[row(2,40000)],[row(1,40000)]);assert.deepEqual([r.delta,r.unresolved,r.unallocated,r.review],[0,0,true,1]);});
test('partially approved same-price added units leave only the remainder',()=>{const r=reconcile([],[row(3,80000)],[row(2,80000),row(1,80000)]);assert.equal(r.unresolved,80000);});
test('duplicate invoice and unsupported approval status fail closed',()=>{const a=row(1,100);assert.throws(()=>reconcile([],[a,a]),/Duplicate/);assert.throws(()=>reconcile([],[a],[{...a,status:'revoked'}]),/Unsupported/);});

test('unchanged line with conflicting approval composition needs confirmation',()=>{const r=reconcile([row(2,25000)],[row(2,25000)],[row(1,50000)]);assert.deepEqual([r.review,r.unallocated,r.delta],[1,true,0]);});
test('same ID with changed description is not an unchanged line',()=>{const a=row(1,100),b={...a,label:'different scope'};const r=reconcile([a],[b]);assert.deepEqual([r.rows[0].kind,r.rows[0].scopeConflict,r.unallocated,r.delta],['Changed',true,true,0]);});
