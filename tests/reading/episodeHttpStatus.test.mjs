import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const dir=mkdtempSync(join(tmpdir(),'shadow-episode-http-'));
execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),
 '--target','ES2022','--module','commonjs','--strict','--skipLibCheck',
 '--outDir',dir,'src/reading/episodeHttpStatus.ts','src/reading/episodeTypes.ts'],{stdio:'inherit'});
writeFileSync(join(dir,'package.json'),' {"type":"commonjs"} ');
const require=createRequire(import.meta.url);
const {classifyEpisodeHttpStatus}=require(join(dir,'episodeHttpStatus.js'));
test('permission errors cannot become readable content',()=>{
 assert.equal(classifyEpisodeHttpStatus(401).kind,'login');
 assert.equal(classifyEpisodeHttpStatus(423).kind,'locked');
 assert.equal(classifyEpisodeHttpStatus(403).kind,'unavailable');
 assert.equal(classifyEpisodeHttpStatus(404).kind,'unavailable');
});
test('valid 200 data must pass independent payload validation',()=>{
 assert.equal(classifyEpisodeHttpStatus(200),null);
 assert.equal(classifyEpisodeHttpStatus(200,{ok:false,code:'EPISODE_LOCKED'}).kind,'locked');
});
test.after(()=>rmSync(dir,{recursive:true,force:true}));
