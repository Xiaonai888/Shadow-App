const named:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
export function decodeNovelEntities(text:string):string {
 return text.replace(/&(#x[0-9a-f]{1,6}|#[0-9]{1,7}|amp|lt|gt|quot|apos|nbsp);/gi,(whole,key:string)=>{
  if(key[0]!=='#')return named[key.toLowerCase()]??whole;
  const hex=key[1].toLowerCase()==='x';const n=parseInt(key.slice(hex?2:1),hex?16:10);
  return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'\ufffd';
 });
}
