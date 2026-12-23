import {sha,sources} from './config.mjs';
export function validateCheckpoint(doc){
 if(doc?.schemaVersion!==1||!doc.repositories)throw Error('Invalid checkpoint schema');
 for(const key of ['web','app','backend']){const r=doc.repositories[key];if(!r||!(r.lastAnalyzedCommit===null||sha.test(r.lastAnalyzedCommit)))throw Error(`Invalid checkpoint: ${key}`);}
 return doc;
}
export function advance(doc,key,report){
 validateCheckpoint(doc);
 if(!Object.hasOwn(sources,key))throw Error('Unsupported source');
 if(doc.repositories[key].lastAnalyzedCommit!==report.base||!sha.test(report.head)||report.repository!==sources[key].repository)throw Error('Checkpoint mismatch');
 if(report.status!=='needs_review'||!Array.isArray(report.commits)||!Array.isArray(report.unclassifiedPaths)||!Array.isArray(report.declarations))throw Error('Incomplete report');
 const next=structuredClone(doc);next.repositories[key].lastAnalyzedCommit=report.head;return next;
}
