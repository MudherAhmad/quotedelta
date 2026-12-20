import fs from 'node:fs';
const p=n=>new URL(n,import.meta.url);
const template=fs.readFileSync(p('template.html'),'utf8');
const core=fs.readFileSync(p('core.mjs'),'utf8').replace(/^export /gm,'');
const ui=fs.readFileSync(p('ui.js'),'utf8');
fs.writeFileSync(p('index.html'),template.replace('/*INLINE*/',()=>core+'\n'+ui));
