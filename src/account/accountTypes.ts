export type WalletBalances={diamond:number|null;coin:number|null;voucher:number|null};
export type Profile={name:string;username:string;bio:string;avatar:string;wallet:WalletBalances;unread:number|null;author:{name:string;username:string;bio:string;avatar:string;status:string}|null};
const str=(v:unknown)=>typeof v==='string'?v:'';
const image=(v:unknown)=>/^https:\/\//i.test(str(v))?str(v):'';
const balance=(v:unknown):number|null=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
export function parseProfile(d:any,id:string):Profile{
 if(d?.ok!==true||d.user?.id!==id)throw Error('INVALID_PROFILE');
 const u=d.user,a=d.author_page,w=d.wallet;
 return {name:str(u.name),username:str(u.username),bio:str(u.bio),avatar:image(u.avatar_url),wallet:{diamond:balance(w?.diamond_balance),coin:balance(w?.coin_balance??w?.gem_balance),voucher:balance(w?.voucher_balance)},unread:balance(d.inbox_unread_count),author:d.has_author_page===true&&a?.user_id===id?{name:str(a.page_name),username:str(a.page_username),bio:str(a.bio),avatar:image(a.avatar_url),status:str(a.status)}:null};
}
