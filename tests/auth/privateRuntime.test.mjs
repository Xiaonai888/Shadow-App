// Run with node --test tests/auth/privateRuntime.test.mjs; requires installed TypeScript.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const dir=mkdtempSync(join(tmpdir(),'shadow-auth-'));
let runtime,request;
try {
 execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--ignoreConfig','--target','ES2022','--module','commonjs','--strict','--skipLibCheck','--outDir',dir,'src/auth/privateCleanup.ts','src/auth/sessionRequest.ts'],{stdio:'pipe'});
 writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');
 const require=createRequire(import.meta.url);
 runtime=require(join(dir,'privateCleanup.js'));
 request=require(join(dir,'sessionRequest.js'));
} finally {rmSync(dir,{recursive:true,force:true});}
test('logout aborts previous request and rejects stale response',()=>{
 const old=request.sessionRequest();try{runtime.clearPrivateRuntime();assert.equal(old.signal.aborted,true);assert.throws(()=>old.assertCurrent(),/CANCELLED/);const fresh=request.sessionRequest();try{fresh.assertCurrent();}finally{fresh.dispose();}}finally{old.dispose();}
});
test('cleanup runs all callbacks even if one fails and unregister works',()=>{
 let calls=0;const a=runtime.registerPrivateCleanup(()=>{throw Error('test');});const b=runtime.registerPrivateCleanup(()=>{calls++;});try{assert.equal(runtime.clearPrivateRuntime(),1);assert.equal(calls,1);b();assert.equal(runtime.clearPrivateRuntime(),1);assert.equal(calls,1);}finally{a();b();}
});
test('screen cancellation and pre-aborted signals reject stale responses',()=>{
 const c=new AbortController();const r=request.sessionRequest(c.signal);try{c.abort();assert.throws(()=>r.assertCurrent(),/CANCELLED/);}finally{r.dispose();}const late=request.sessionRequest(c.signal);try{assert.equal(late.signal.aborted,true);}finally{late.dispose();}
});
test('request timeout cancels work',async()=>{const r=request.sessionRequest(undefined,5);try{await new Promise(resolve=>setTimeout(resolve,25));assert.throws(()=>r.assertCurrent(),/CANCELLED/);}finally{r.dispose();}});
