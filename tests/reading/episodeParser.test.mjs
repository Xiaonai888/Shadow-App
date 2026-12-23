import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';

const dir = mkdtempSync(join(tmpdir(), 'shadow-episode-parser-'));
let parseEpisode;
try {
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'),
    '--target','ES2022','--module','commonjs','--strict',
    '--skipLibCheck','--outDir',dir,
    'src/reading/episodeParser.ts','src/reading/episodeTypes.ts','src/story/storyTypes.ts'],
  {stdio:'inherit'});
  writeFileSync(join(dir,'package.json'),' {"type":"commonjs"} ');
  const require = createRequire(import.meta.url);
  parseEpisode = require(join(dir,'reading','episodeParser.js')).parseEpisode;
} finally { /* keep compiled files through tests */ }

const id = '11111111-1111-4111-8111-111111111111';
const chapter = '22222222-2222-4222-8222-222222222222';
function response(){return {ok:true,locked:false,story:{id,title:'Story',story_type:'novel',is_adult:false,story_status:'New'},episode:{id:chapter,story_id:id,title:'Chapter',status:'published',is_locked:false,content:'Hello\nWorld'}};}
test('accepts authorized plain-text novel with actual backend shape',()=>{
  const data = response();
  assert.equal(parseEpisode(data,id,chapter).kind,'ready');
  assert.equal(parseEpisode(data,id,chapter).episode.content,'Hello\nWorld');
});
test('rejects mismatched IDs or locked content',()=>{
  const data = response(); data.episode.story_id = chapter;
  assert.equal(parseEpisode(data,id,chapter).kind,'unavailable');
  data.episode.story_id = id;data.episode.is_locked = true;
  assert.equal(parseEpisode(data,id,chapter).kind,'unavailable');
  data.episode.is_locked = false;data.locked = true;
  assert.equal(parseEpisode(data,id,chapter).kind,'locked');
});
test('accepts supported rich text without stripping formatting',()=>{
  const data=response();data.episode.content='<p>Hello</p>';
  assert.equal(parseEpisode(data,id,chapter).kind,'ready');
  data.episode.content='<img src="https://example.com/image.png">';
  assert.equal(parseEpisode(data,id,chapter).kind,'unsupported');
});
test('rejects adult and unpublished story state when supplied',()=>{
  const data=response();data.story.is_adult=true;
  assert.equal(parseEpisode(data,id,chapter).kind,'unavailable');
  data.story.is_adult=false;data.story.status='draft';
  assert.equal(parseEpisode(data,id,chapter).kind,'unavailable');
});
test.after(()=>rmSync(dir,{recursive:true,force:true}));
