import {runQueue} from './queue-run.mjs';
const args=process.argv.slice(2);if(args.some(a=>a!=='--apply')||args.length>1)throw Error('Usage: node scripts/feature-sync/queue-cli.mjs [--apply]');console.log(JSON.stringify(runQueue('feature-sync',args.includes('--apply')),null,2));
