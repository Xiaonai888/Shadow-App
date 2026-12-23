import {execFileSync} from 'node:child_process';
import {sources} from './config.mjs';
import {readJSON,atomicJSON,withLock} from './checkpoint-storage.mjs';
const [web,backend,...flags]=process.argv.slice(2);
if(!web||!backend||flags.length>1||flags.some(x=>x!=='--apply'))throw Error('Usage: initialize-baseline.mjs WEB_CLONE BACKEND_CLONE [--apply]');
const memory='feature-sync', p=memory+'/checkpoints.json';
const registry=readJSON('feature-registry.json');
const git=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',timeout:30000}).trim();
const work=()=>{
 const doc=readJSON(p); const next=structuredClone(doc);
 for(const [key,clone] of Object.entries({web,backend})){
 const cfg=sources[key], b=registry.baseline[key], origin=git(clone,'remote','get-url','origin');
 if(![`https://github.com/${cfg.repository}`,`https://github.com/${cfg.repository}.git`,`git@github.com:${cfg.repository}.git`].includes(origin))throw Error('Wrong origin '+key);
 if(b.repository!==cfg.repository||!/^[a-f0-9]{40}$/.test(b.commitSha))throw Error('Invalid registry baseline');
 const head=git(clone,'rev-parse','refs/remotes/origin/main');
 if(git(clone,'rev-parse',b.commitSha+'^{tree}')!==b.treeSha)throw Error('Baseline tree mismatch '+key);
 git(clone,'merge-base','--is-ancestor',b.commitSha,head);
 git(clone,'cat-file','-e',head+':'+cfg.ledger);
 if(doc.repositories[key].lastAnalyzedCommit!==null)throw Error('Already initialized '+key);
 next.repositories[key].lastAnalyzedCommit=b.commitSha;
 next.repositories[key].baselineStatus='legacy_inventory_unverified';
 next.repositories[key].baselineTree=b.treeSha;
 console.log(JSON.stringify({key,base:b.commitSha,head,status:'inventory anchor only; parity unverified'}));
 }
 if(flags.includes('--apply'))atomicJSON(p,next);
};
if(flags.includes('--apply'))withLock(memory+'/.checkpoint.lock',work);else work();
