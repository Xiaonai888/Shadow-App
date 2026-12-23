import {sources} from './config.mjs';
import {inspect} from './git-reader.mjs';
import {classify} from './classify.mjs';
const [source,root,base,head]=process.argv.slice(2);
if(!Object.hasOwn(sources,source)||!root||!base||!head)throw Error('Usage: node scripts/feature-sync/preview.mjs web|backend LOCAL_CLONE BASE_SHA HEAD_SHA');
const cfg=sources[source];
console.log(JSON.stringify(classify(inspect(root,base,head,cfg.ledger),cfg.repository),null,2));
