import {run} from './checkpoint-run.mjs';
const [key,clone,head,mode,...extra]=process.argv.slice(2);
if(!key||!clone||!head||extra.length||(mode!==undefined&&mode!=='--apply'))throw Error('Usage: node scripts/feature-sync/checkpoint-cli.mjs web|backend LOCAL_CLONE HEAD_SHA [--apply]');
console.log(JSON.stringify(run({memory:'feature-sync',key,clone,head,apply:mode==='--apply'}),null,2));
