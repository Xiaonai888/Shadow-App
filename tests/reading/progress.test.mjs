import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const dir=mkdtempSync(join(tmpdir(),'shadow-progress-'));let createProgressCommit,episodeNeighbors;
try{const tsc=process.env.SHADOW_TEST_TSC||resolve('node_modules/typescript/bin/tsc');const version=execFileSync(process.execPath,[tsc,'--version'],{encoding:'utf8'});execFileSync(process.execPath,[tsc,...(/Version [6-9]\./.test(version)?['--ignoreConfig']:[]),'--target','ES2022','--module','commonjs','--strict','--skipLibCheck','--outDir',dir,'src/reading/progressCommit.ts','src/reading/episodeOrder.ts'],{stdio:'inherit'});writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');const require=createRequire(import.meta.url);({createProgressCommit}=require(join(dir,'progressCommit.js')));({episodeNeighbors}=require(join(dir,'episodeOrder.js')));}finally{rmSync(dir,{recursive:true,force:true});}
test('progress age, cooldown and monotonic writes',async()=>{let t=0;const writes=[];let saved=0;const g=createProgressCommit(async p=>{writes.push(p);return true;},()=>saved++,()=>t);g.observe(50);assert.equal(await g.flush(),false);t=15000;assert.equal(await g.flush(),true);g.observe(20);t=75000;assert.equal(await g.flush(),false);g.observe(80);assert.equal(await g.flush(),true);assert.deepEqual(writes,[50,80]);assert.equal(saved,2);});
test('closed gate suppresses late notification',async()=>{let t=0,release,saved=0;const g=createProgressCommit(()=>new Promise(r=>release=r),()=>saved++,()=>t);g.observe(80);t=15000;const p=g.flush();assert.equal(await g.flush(),false);g.close();release(true);assert.equal(await p,false);assert.equal(saved,0);});
test('neighbors sorted without mutating source and missing current safe',()=>{const a=[{id:'b',number:2},{id:'a',number:1},{id:'c',number:3}];assert.deepEqual(episodeNeighbors(a,'b'),{previous:a[1],next:a[2]});assert.deepEqual(episodeNeighbors(a,'x'),{previous:null,next:null});assert.equal(a[0].id,'b');});
