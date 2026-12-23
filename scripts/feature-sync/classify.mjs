import {isDeepStrictEqual} from 'node:util';
function records(doc,repository){
 if(doc===null)return [];
 if(doc.schemaVersion!==1||doc.repository!==repository||!Array.isArray(doc.changes))throw Error('Invalid ledger');
 const ids=new Set();
 for(const c of doc.changes){if(!c||! /^[\w-]{1,120}$/.test(c.changeId??'')||ids.has(c.changeId)||! /^[A-Z0-9_-]{1,120}$/.test(c.featureId??'')||!['required','review','none'].includes(c.appImpact)||!Array.isArray(c.paths)||!c.paths.length||c.paths.some(p=>typeof p!=='string'||!p||p.startsWith('/')||p.split('/').includes('..')))throw Error('Invalid declaration');ids.add(c.changeId);}
 return doc.changes;
}
export function classify(scan,repository){
 const old=records(scan.before,repository), current=records(scan.after,repository), byId=new Map(current.map(c=>[c.changeId,c]));
 for(const c of old)if(!isDeepStrictEqual(c,byId.get(c.changeId)))throw Error('History rewritten');
 const known=new Set(old.map(c=>c.changeId)), added=current.filter(c=>!known.has(c.changeId));
 const paths=[...new Set(scan.commits.flatMap(c=>c.paths))].sort();
 return {repository,base:scan.base,head:scan.head,commits:scan.commits, declarations:added.map(c=>({...c,status:'needs_review'})),unclassifiedPaths:paths.filter(p=>!added.some(c=>c.paths.includes(p))),status:'needs_review',checkpointAdvanced:false};
}
