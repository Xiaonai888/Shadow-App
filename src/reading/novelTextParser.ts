import type {NovelDocument,NovelParagraph} from './novelTextTypes';
import {decodeNovelEntities} from './novelEntities';
const unsupported=():NovelDocument=>({kind:'unsupported'});
export function parseNovelText(source:string):NovelDocument {
 if(typeof source!=='string'||!source.trim()||source.length>500000||/^\s*[\[{]/.test(source))return unsupported();
 if(!/<\/?[a-z][^>]*>/i.test(source))return {kind:'ready',paragraphs:source.replace(/\r\n?/g,'\n').split(/\n\s*\n+/).filter(x=>x.trim()).map(text=>({align:'left',runs:[{text,bold:false,italic:false,underline:false}]}))};
 const paragraphs:NovelParagraph[]=[];let p:NovelParagraph={align:'left',runs:[]};const stack:string[]=[];let count=0;
 const flush=()=>{if(p.runs.length)paragraphs.push(p);p={align:'left',runs:[]};};
 const add=(text:string)=>{if(text)p.runs.push({text,bold:stack.some(x=>x==='b'||x==='strong'),italic:stack.some(x=>x==='i'||x==='em'),underline:stack.includes('u')});};
 const tokens=source.match(/<[^>]*>|[^<]+|</g)??[];
 for(const token of tokens){if(++count>20000)return unsupported();if(token[0]!=='<'){add(decodeNovelEntities(token));continue;}
  const m=/^<(\/?)(p|div|br|b|strong|i|em|u|span)\b([^>]*)>$/i.exec(token);if(!m)return unsupported();
  const closing=!!m[1],tag=m[2].toLowerCase(),attrs=m[3].trim();
  if(closing&&attrs)return unsupported();
  if(tag==='br'){if(closing||!(attrs===''||attrs==='/'))return unsupported();add('\n');continue;}
  if(closing){if(stack.pop()!==tag)return unsupported();if(tag==='p'||tag==='div')flush();continue;}
  if(stack.length>=32)return unsupported();
  if(tag==='p'||tag==='div'){
   if(stack.length)return unsupported();flush();
   if(attrs){const a=/^(?:align\s*=\s*["'](left|center|right)["']|style\s*=\s*["']\s*text-align\s*:\s*(left|center|right)\s*;?\s*["'])$/i.exec(attrs);if(!a)return unsupported();p.align=(a[1]||a[2]).toLowerCase() as NovelParagraph['align'];}
  }else if(attrs)return unsupported();
  stack.push(tag);
 }
 if(stack.length)return unsupported();flush();return paragraphs.some(x=>x.runs.some(r=>r.text.trim()))?{kind:'ready',paragraphs}:unsupported();
}
