import {createHash} from 'node:crypto';
import {sources,sha} from './config.mjs';
const digest=s=>createHash('sha256').update(s).digest('hex');
export function buildQueue(reports){
 const items=new Map();
 function add(key,evidence){const id=digest(key);const item=items.get(id)??{id,key,status:'needs_review',evidence:[]};if(!item.evidence.some(e=>JSON.stringify(e)===JSON.stringify(evidence)))item.evidence.push(evidence);items.set(id,item);}
 for(const r of reports){if(!Object.values(sources).some(s=>s.repository===r.repository)||!sha.test(r.base)||!sha.test(r.head)||!Array.isArray(r.declarations)||!Array.isArray(r.unclassifiedPaths))throw Error('Invalid report');
 const ref={repository:r.repository,base:r.base,head:r.head};
 for(const c of r.declarations){if(!/^[A-Z0-9_-]{1,120}$/.test(c.featureId)||!c.changeId)throw Error('Invalid declaration');add('feature:'+c.featureId,{...ref,changeId:c.changeId,appImpact:c.appImpact});}
 for(const p of r.unclassifiedPaths){if(typeof p!=='string'||!p)throw Error('Invalid path');add('path:'+r.repository+':'+p,ref);}}
 return {schemaVersion:1,items:[...items.values()].sort((a,b)=>a.id.localeCompare(b.id))};
}
