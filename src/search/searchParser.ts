import {validId} from '../story/storyTypes';
import type {SearchStory} from './searchTypes';
const str=(v:unknown)=>typeof v==='string'?v:'';
const count=(v:unknown)=>Math.max(0,Number.isFinite(Number(v))?Number(v):0);
function image(v:unknown){try{if(typeof v!=='string')return null;const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function parseSearch(data:any):SearchStory[]{if(data?.ok!==true||!Array.isArray(data.stories))throw new Error('INVALID_RESPONSE');const seen=new Set<string>();return data.stories.slice(0,10).flatMap((r:any)=>{if(!r||!validId(r.id)||r.is_adult!==false||!str(r.title).trim()||seen.has(r.id))return [];seen.add(r.id);return [{id:r.id,title:r.title,cover:image(r.cover_url),author:str(r.author_page?.page_name)||str(r.authorPage?.page_name)||str(r.author?.page_name)||str(r.author_name),views:count(r.total_views),likes:count(r.total_likes)}];});}
