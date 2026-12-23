export function episodeNeighbors<T extends {id:string;number:number}>(episodes:readonly T[],current:string){
 const seen=new Set<string>();const ordered=episodes.filter(e=>{if(!e.id||!Number.isFinite(e.number)||e.number<=0||seen.has(e.id))return false;seen.add(e.id);return true;}).sort((a,b)=>a.number-b.number);
 const index=ordered.findIndex(e=>e.id===current);return {previous:index>0?ordered[index-1]:null,next:index>=0?ordered[index+1]??null:null};
}
