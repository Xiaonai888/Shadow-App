import fs from 'node:fs';
import path from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {sources,sha} from './config.mjs';
import {inspect} from './git-reader.mjs';
import {classify} from './classify.mjs';
import {validateCheckpoint,advance} from './checkpoint.mjs';
import {readJSON,atomicJSON,withLock} from './checkpoint-storage.mjs';
export function run({memory,key,clone,head,apply=false}){
 if(!Object.hasOwn(sources,key)||!sha.test(head))throw Error('Invalid source/head');
 const p=path.join(memory,'checkpoints.json');
 const work=()=>{const doc=validateCheckpoint(readJSON(p));const base=doc.repositories[key].lastAnalyzedCommit;
 if(base===null)throw Error('Baseline not approved; audit required before checkpoint initialization');
 const cfg=sources[key];const report=classify(inspect(clone,base,head,cfg.ledger),cfg.repository);
 if(!apply||base===head)return report;
 const dest=path.join(memory,'changes',key,`${base}-${head}.json`);
 if(fs.existsSync(dest)){if(!isDeepStrictEqual(readJSON(dest),report))throw Error('Conflicting existing report');}else atomicJSON(dest,report);
 // Record all unresolved changes before moving the local cursor. Review remains pending.
 atomicJSON(p,advance(doc,key,report));return {...report,checkpointAdvanced:true};};
 return apply?withLock(path.join(memory,'.checkpoint.lock'),work):work();
}
