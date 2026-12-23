import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const index = read('feature-sync/index.json');
const checkpoints = read('feature-sync/checkpoints.json');
const legacy = read(index.legacyRegistry);
assert.equal(index.schemaVersion,1);
assert.equal(checkpoints.schemaVersion,1);
assert.equal(index.inventoryComplete,false,'S1A cannot certify complete inventory');
assert.ok(Array.isArray(legacy.features));
const ids = new Set(legacy.features.map(f=>f.id));
for(const f of index.features){
 assert.match(f.id,/^[A-Z][A-Z0-9-]+$/);
 assert.ok(!ids.has(f.id),`Duplicate ID: ${f.id}`); ids.add(f.id);
 assert.equal(f.status,'needs_review');
 assert.ok(f.paths.length);
 for(const p of f.paths){assert.ok(/^src\/[\w/.-]+$/.test(p)&&!p.split('/').includes('..'));assert.ok(fs.statSync(path.join(root,p)).isFile(),`Missing ${p}`);}
}
for(const k of ['web','app','backend']){assert.match(checkpoints.repositories[k].observedTree,/^[a-f0-9]{40}$/);assert.equal(checkpoints.repositories[k].lastAnalyzedCommit,null);}
console.log(`PASS S1A memory structure: ${index.features.length} review records; no parity certification.`);
