export type SlideSection='home_top_slider'|'manga_top_slider'|`shadow_spotlight${''|'_en'|'_zh'|'_ja'|'_ko'}`|`event_perks_hub${''|'_en'|'_zh'|'_ja'|'_ko'}`;
export type HomeSlide={id:string;image:string;title:string;subtitle:string;link:string};
const cache=new Map<SlideSection,{at:number;items:HomeSlide[]}>();
export function parseSlides(value:unknown):HomeSlide[]{
 const d=value as {ok?:boolean;slides?:unknown[]};
 if(d?.ok!==true||!Array.isArray(d.slides))throw Error('INVALID_SLIDES');
 const seen=new Set<string>();
 return d.slides.slice(0,20).flatMap((raw):HomeSlide[]=>{const x=raw as Record<string,unknown>;if(!x||typeof x.id!=='string'||seen.has(x.id)||x.is_active===false||typeof x.image_url!=='string')return [];try{const u=new URL(x.image_url);if(u.protocol!=='https:'||u.username||u.password)return [];seen.add(x.id);const str=(v:unknown)=>typeof v==='string'?v:'';return [{id:x.id,image:u.href,title:str(x.title),subtitle:str(x.subtitle),link:str(x.link_url)}];}catch{return [];}});
}
export async function loadSlides(section:SlideSection,signal:AbortSignal){
 const saved=cache.get(section);if(saved&&Date.now()-saved.at<(section==='home_top_slider'?300000:21600000))return saved.items;
 const r=await fetch('https://shadow-backend-kucw.onrender.com/api/slides?section_key='+encodeURIComponent(section),{signal,headers:{Accept:'application/json'},credentials:'omit'});if(!r.ok)throw Error('SLIDES_HTTP');const items=parseSlides(await r.json());if(!signal.aborted)cache.set(section,{at:Date.now(),items});return items;
}
