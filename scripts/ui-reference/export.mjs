import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
export function collect(root, paths){
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:32*1024*1024});
 const commit=git('rev-parse','HEAD').trim();
 const tracked=git('ls-tree','-r','--name-only',commit).split('\n');
 const files=tracked.filter(p=>paths.some(x=>p===x||p.startsWith(x+'/'))&&/\.(jsx?|tsx?|css|svg|json)$/.test(p));
 return {commit,files:files.map(path=>({path,blob:git('rev-parse',`${commit}:${path}`).trim(),source:git('show',`${commit}:${path}`)})),missing:paths.filter(x=>!files.some(p=>p===x||p.startsWith(x+'/')))};
}
export function report(web,app,config){return {schemaVersion:1,scope:config.scope,web:collect(web,config.web),app:collect(app,config.app),status:'source_reference_only',visualVerified:false};}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 const [web,app,out]=process.argv.slice(2);if(!web||!app||!out)throw Error('Usage: export.mjs WEB APP OUTPUT');
 const config=JSON.parse(readFileSync(new URL('./mine.json',import.meta.url),'utf8'));const data=report(web,app,config);mkdirSync(resolve(out,'..'),{recursive:true});writeFileSync(out,JSON.stringify(data,null,2));console.log(`Web ${data.web.commit}: ${data.web.files.length} files; App ${data.app.commit}: ${data.app.files.length} files`);if(data.web.missing.length||data.app.missing.length){console.error('Missing reference paths',data.web.missing,data.app.missing);process.exitCode=1;}
}
