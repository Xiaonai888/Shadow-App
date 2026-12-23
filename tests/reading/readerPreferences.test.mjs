import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const dir=mkdtempSync(join(tmpdir(),'shadow-prefs-'));let p,s;
try{execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),...((Number(execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--version'],{encoding:'utf8'}).match(/[0-9]+/)?.[0])>=6)?['--ignoreConfig']:[]),'--target','ES2022','--module','commonjs','--strict','--skipLibCheck','--outDir',dir,'src/reading/readerPreferences.ts','src/reading/readerPreferenceStore.ts'],{stdio:'inherit'});writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');const require=createRequire(import.meta.url);p=require(join(dir,'readerPreferences.js'));s=require(join(dir,'readerPreferenceStore.js'));}finally{rmSync(dir,{recursive:true,force:true});}
test('invalid settings fall back',()=>assert.deepEqual(p.normalizeReaderPreferences({fontSize:NaN,lineSpacing:'2',color:'invalid'}),p.defaultReaderPreferences));
test('settings clamp',()=>assert.deepEqual(p.normalizeReaderPreferences({fontSize:100,lineSpacing:0,color:'dark'}),{fontSize:30,lineSpacing:1.4,color:'dark'}));
test('ordered local saves',async()=>{let raw=null;const store=s.createReaderPreferenceStore({getItemAsync:async()=>raw,setItemAsync:async(k,v)=>{raw=v;}});await Promise.all([store.save({...p.defaultReaderPreferences,fontSize:20}),store.save({...p.defaultReaderPreferences,fontSize:24})]);assert.equal((await store.load()).fontSize,24);});
test('corrupt storage fallback',async()=>{const store=s.createReaderPreferenceStore({getItemAsync:async()=>'{',setItemAsync:async()=>{}});assert.deepEqual(await store.load(),p.defaultReaderPreferences);});
