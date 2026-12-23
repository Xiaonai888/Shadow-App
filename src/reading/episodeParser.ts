import {parseNovelText} from './novelTextParser';
import type {EpisodeResult,MangaPage,MangaImage,ChatDocument,ChatMessage,ChatCharacter} from './episodeTypes';
import {validId} from '../story/storyTypes';

// Only the Backend can grant episode access. A public catalogue can never unlock an episode.
type Obj=Record<string,unknown>;
const record=(x:unknown):Obj|null=>x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Obj:null;
const str=(v:unknown,max=4096):string=>typeof v==='string'?v.slice(0,max):'';
const safeUrl=(v:unknown):string|null=>{if(typeof v!=='string'||v.length>2048)return null;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
const order=(v:unknown):number=>typeof v==='number'&&Number.isFinite(v)?v:Number(v)||0;
const size=(v:unknown):number=>{const n=Number(v);return Number.isFinite(n)&&n>0&&n<100000?n:0;};

function mangaPages(value:unknown):MangaPage[]|null{
 if(!Array.isArray(value)||value.length===0||value.length>200)return null;
 const sorted=[...value].sort((a,b)=>order(record(a)?.sort_order)-order(record(b)?.sort_order));
 const pages:MangaPage[]=[];
 for(let i=0;i<sorted.length;i++){
  const p=record(sorted[i]);if(!p)return null;
  const parts=p.parts;
  if(parts!==undefined&&parts!==null&&!Array.isArray(parts))return null;
  const raw=Array.isArray(parts)&&parts.length? [...parts].sort((a,b)=>order(record(a)?.part_index)-order(record(b)?.part_index)) : [p];
  if(raw.length>24)return null;
  const images:MangaImage[]=[];
  for(let j=0;j<raw.length;j++){
   const item=record(raw[j]);const imageUrl=safeUrl(item?.image_url);if(!imageUrl)return null;
   images.push({id:str(item?.id,100)||`${i}-${j}`,imageUrl,width:size(item?.width),height:size(item?.height)});
  }
  pages.push({id:str(p.id,100)||String(i),images});
 }
 return pages.length?pages:null;
}

function parseChat(content:string):ChatDocument|null{
 if(content.length>1_500_000)return null;
 let value:unknown;try{value=JSON.parse(content);}catch{return null;}
 const doc=record(value);if(doc?.format!=='shadow_chat_story_v1'||!Array.isArray(doc.messages)||doc.messages.length>3000)return null;
 const rawCharacters=Array.isArray(doc.characters)?doc.characters:[];if(rawCharacters.length>150)return null;
 const characters:ChatCharacter[]=rawCharacters.map((v,i)=>{
  const x=record(v);return {id:str(x?.id,100)||`character-${i}`,nickname:str(x?.nickname,100),avatarUrl:safeUrl(x?.avatar_url),isLead:x?.is_lead===true,chatSide:str(x?.chat_side,12)};
 }).sort((a,b)=>a.id.localeCompare(b.id));
 const raw=doc.messages.map((v,i)=>({value:record(v),index:i})).sort((a,b)=>order(a.value?.sort_order)-order(b.value?.sort_order)||a.index-b.index);
 const messages:ChatMessage[]=[];
 for(const {value:m,index} of raw){if(!m)continue;
  const type=str(m.type,30)||'chat';const text=str(m.text,20000);const imageUrl=safeUrl(m.image_url??m.imageUrl);
  if((type==='image'||type==='sticker')&&!imageUrl)continue;
  if(type!=='image'&&type!=='sticker'&&type!=='audio'&&type!=='voice'&&!text.trim())continue;
  // Unknown types remain visible as text; voice requires a separate reviewed media player.
  messages.push({id:str(m.id,100)||String(index),type,characterId:str(m.character_id??m.characterId,100),text,imageUrl});
 }
 if(!messages.length)return null;
 return {leadCharacterId:str(doc.lead_character_id??doc.leadCharacterId,100),characters,messages};
}

export function parseEpisode(data:unknown,storyId:string,episodeId:string):EpisodeResult{
 if(!validId(storyId)||!validId(episodeId))return {kind:'unavailable'};
 const response=record(data);if(response?.ok!==true)return {kind:'unavailable'};
 if(response.locked===true)return {kind:'locked'};
 if(response.locked!==false)return {kind:'unavailable'};
 const story=record(response.story),episode=record(response.episode);
 if(!story||!episode||story.id!==storyId||episode.id!==episodeId||episode.story_id!==storyId||
 story.is_adult!==false||episode.is_adult===true||episode.is_locked!==false||
 (story.status!=null&&story.status!=='published')||(episode.status!=null&&episode.status!=='published'))return {kind:'unavailable'};
 const title=str(episode.title,300),storyTitle=str(story.title,300);if(!title.trim()||!storyTitle.trim())return {kind:'unavailable'};
 const rawNote=episode.author_note;
 const authorNote=typeof rawNote==='string'&&!/<\/?[a-z][^>]*>/i.test(rawNote)?rawNote.slice(0,10000):'';
 const common={storyId,episodeId,storyTitle,title,authorNote};
 if(story.story_type==='manga'){
  const pages=mangaPages(episode.pages);if(!pages)return {kind:'unsupported'};
  return {kind:'ready',episode:{...common,format:'manga',content:'',pages}};
 }
 if(story.story_type==='chat_story'){
  if(typeof episode.content!=='string')return {kind:'unsupported'};
  const chat=parseChat(episode.content);if(!chat)return {kind:'unsupported'};
  return {kind:'ready',episode:{...common,format:'chat_story',content:'',chat,authorNote:''}};
 }
 if(story.story_type!=='novel'||typeof episode.content!=='string')return {kind:'unsupported'};
 if(!episode.content.trim()||parseNovelText(episode.content).kind!=='ready')return {kind:'unsupported'};
 return {kind:'ready',episode:{...common,content:episode.content}};
}
