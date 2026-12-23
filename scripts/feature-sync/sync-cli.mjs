import {execFileSync} from 'node:child_process';
import {run} from './checkpoint-run.mjs';
import {runQueue} from './queue-run.mjs';
import {sources} from './config.mjs';
import {readJSON} from './checkpoint-storage.mjs';
const [web,backend,...flags]=process.argv.slice(2);
if(!web||!backend||flags.length>1||flags.some(x=>x!=='--apply'))throw Error('Usage: node scripts/feature-sync/sync-cli.mjs WEB_CLONE BACKEND_CLONE [--apply]');
const apply=flags.includes('--apply'), memory='feature-sync';
const git=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',timeout:30000}).trim();
const inputs=Object.entries({web,backend}).map(([key,clone])=>{
 const cfg=sources[key], origin=git(clone,'remote','get-url','origin');
 if(![`https://github.com/${cfg.repository}`,`https://github.com/${cfg.repository}.git`,`git@github.com:${cfg.repository}.git`].includes(origin))throw Error(`Wrong repository: ${key}`);
 const head=git(clone,'rev-parse','refs/remotes/origin/main');
 git(clone,'cat-file','-e',`${head}:${cfg.ledger}`);
 return {memory,key,clone,head};
});
const checkpoints=readJSON(`${memory}/checkpoints.json`);
for(const input of inputs){if(!checkpoints.repositories[input.key].lastAnalyzedCommit)throw Error(`Baseline approval required: ${input.key}`);run(input);}
for(const input of inputs){const r=run({...input,apply});console.log(JSON.stringify({source:input.key,base:r.base,head:r.head,commits:r.commits.length,unclassified:r.unclassifiedPaths.length}));}
const queue=runQueue(memory,apply);console.log(JSON.stringify({apply,queue}));
