import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export const readJSON=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export function atomicJSON(p,value){
 fs.mkdirSync(path.dirname(p),{recursive:true});const tmp=`${p}.${randomUUID()}.tmp`;
 try{const fd=fs.openSync(tmp,'wx',0o600);try{fs.writeFileSync(fd,JSON.stringify(value,null,2)+'\n');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}fs.renameSync(tmp,p);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
export function withLock(p,fn){const fd=fs.openSync(p,'wx',0o600);try{return fn();}finally{fs.closeSync(fd);fs.unlinkSync(p);}}
