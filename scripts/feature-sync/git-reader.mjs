import {execFileSync} from 'node:child_process';
import {sha} from './config.mjs';
export function inspect(root,base,head,ledger){
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',maxBuffer:32*1024*1024,timeout:30000});
 if(!sha.test(base)||!sha.test(head)) throw Error('Explicit commit SHAs required');
 git('merge-base','--is-ancestor',base,head);
 const commits=git('rev-list','--reverse','--topo-order',`${base}..${head}`).trim().split('\n').filter(Boolean);
 const read=rev=>git('ls-tree','--name-only',rev,'--',ledger).trim()?JSON.parse(git('show',`${rev}:${ledger}`)):null;
 return {base,head,before:read(base),after:read(head),commits:commits.map(commit=>({commit,paths:git('diff-tree','--root','-m','--no-commit-id','--name-only','--no-renames','-r','-z',commit).split('\0').filter(Boolean)}))};
}
