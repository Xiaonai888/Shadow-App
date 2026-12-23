import test from 'node:test';import assert from 'node:assert/strict';import {buildQueue} from './queue.mjs';
const r={repository:'Xiaonai888/Web-React-2',base:'a'.repeat(40),head:'b'.repeat(40),declarations:[{featureId:'APP-LOGIN',changeId:'one',appImpact:'required'}],unclassifiedPaths:['src/a.js']};
test('deduplicates and preserves evidence',()=>{const q=buildQueue([r,r,{...r,head:'c'.repeat(40)}]);assert.equal(q.items.length,2);assert.ok(q.items.every(i=>i.evidence.length===2&&i.status==='needs_review'));});
test('rejects invalid reports',()=>assert.throws(()=>buildQueue([{...r,head:'bad'}])));
