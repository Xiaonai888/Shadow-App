import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const dir=mkdtempSync(join(tmpdir(),'shadow-view-'));let policy,ledger,response,evidence;
try{execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--ignoreConfig','--target','ES2022','--module','commonjs','--strict','--skipLibCheck','--outDir',dir,...['viewPolicy','viewAttemptLedger','viewResponse','viewEvidenceLedger'].map(x=>'src/reading/'+x+'.ts')],{stdio:'inherit'});writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');const require=createRequire(import.meta.url);policy=require(join(dir,'viewPolicy.js'));ledger=require(join(dir,'viewAttemptLedger.js'));response=require(join(dir,'viewResponse.js'));evidence=require(join(dir,'viewEvidenceLedger.js'));}finally{rmSync(dir,{recursive:true,force:true});}
test('qualification thresholds',()=>{assert.equal(policy.qualifiesView(2999,10,60),true);assert.equal(policy.qualifiesView(3000,19,100),false);assert.equal(policy.qualifiesView(3000,20,20),true);});
test('bounded account scoped claims',()=>{let t=0;const l=ledger.createViewAttemptLedger(()=>t,2);assert.equal(l.claim('a','s','e'),true);assert.equal(l.claim('a','s','e'),false);assert.equal(l.claim('b','s','e'),true);assert.equal(l.claim('c','s','e'),false);t+=86400000;assert.equal(l.claim('a','s','e'),true);});
test('backend response distinguishes duplicate and uncertain delivery',()=>{assert.equal(response.classifyViewResponse(200,{ok:true,view:{counted:false}}).confirmed,true);assert.equal(response.classifyViewResponse(500,null).uncertain,true);assert.equal(response.classifyViewResponse(423,null).uncertain,false);});
test('evidence isolation and expiry',()=>{let t=0;const l=evidence.createViewEvidenceLedger(()=>t);l.remember({scope:'a',storyId:'s',episodeId:'e',eventId:'v',at:t});assert.equal(l.find('b','s','e'),undefined);l.ack('b','v');assert.equal(l.find('a','s','e').eventId,'v');t+=86400000;assert.equal(l.find('a','s','e'),undefined);});
