/** Only the visible Reel reads/writes user-specific engagement. */
import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {changeLike,changeSave,readReelEngagement,type Engagement} from './reelsSocialApi';

const locales={
 km:{like:'ចូលចិត្ត',save:'រក្សាទុក',saved:'បានរក្សាទុក',comment:'មតិ',login:'សូមចូលគណនីជាមុន',failed:'មានបញ្ហា សូមសាកម្ដងទៀត',retry:'ទាញម្តងទៀត'},
 en:{like:'Like',save:'Save',saved:'Saved',comment:'Comments',login:'Sign in to continue',failed:'Something went wrong. Try again.',retry:'Retry'},
 zh:{like:'喜欢',save:'收藏',saved:'已收藏',comment:'评论',login:'请先登录',failed:'操作失败，请重试',retry:'重试'},
 ja:{like:'いいね',save:'保存',saved:'保存済み',comment:'コメント',login:'ログインしてください',failed:'失敗しました。再試行してください',retry:'再試行'},
 ko:{like:'좋아요',save:'저장',saved:'저장됨',comment:'댓글',login:'먼저 로그인하세요',failed:'다시 시도하세요',retry:'재시도'},
};
const EMPTY:Engagement={liked:false,likeCount:0,saved:false,saveCount:0};
export function ReelsEngagement({id,account,active,language,onLogin,onComments,onEcho}:{id:string;account:Account|null;active:boolean;language:keyof typeof locales;onLogin:()=>void;onComments:()=>void;onEcho:()=>void}){
 const w=locales[language];
 const [data,setData]=useState<Engagement>(EMPTY),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const lock=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const scope=account?.accountId||'guest';
 useEffect(()=>{
  setData(EMPTY);setError('');
  if(!active)return;
  const controller=new AbortController();setLoading(true);
  void readReelEngagement(id,account,controller.signal).then(next=>{if(!controller.signal.aborted&&!lock.current)setData(next);}).catch(()=>{if(!controller.signal.aborted)setError(w.failed);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[id,scope,account?.token,active]);
 async function update(kind:'like'|'save'){
  if(lock.current||loading||!active)return;
  if(!account){onLogin();return;}
  lock.current=true;setBusy(true);setError('');
  const previous=data,desired=kind==='like'?!data.liked:!data.saved;
  try{
   if(kind==='like'){
    const updated=await changeLike(id,account,desired);
    if(mounted.current)setData(x=>({...x,liked:updated.liked,likeCount:updated.count}));
   }else{
    await changeSave(id,account,desired);
    if(mounted.current){
     // The server confirms the write; refresh counts/status before showing the final state.
     const latest=await readReelEngagement(id,account,undefined,true);
     if(mounted.current)setData(latest);
    }
   }
  }catch{
   if(mounted.current){setData(previous);setError(w.failed);}
  }finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const button=(label:string,icon:string,selected:boolean,count:number|undefined,action:()=>void)=>
  <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected,disabled:busy||loading}} disabled={busy||loading} onPress={action} style={{alignItems:'center',minWidth:65,minHeight:48,justifyContent:'center',gap:3}}>
    <Text style={{fontSize:22,color:selected?'#eab308':'#fff'}}>{icon}</Text>
    <Text style={{fontSize:11,color:'#f4f4f5'}}>{count===undefined?label:count.toLocaleString()}</Text>
  </Pressable>;
 return <View style={{backgroundColor:'#151519',paddingHorizontal:8,paddingVertical:4}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-around'}}>
   {button(w.like,data.liked?'♥':'♡',data.liked,loading?undefined:data.likeCount,()=>void update('like'))}
   {button(data.saved?w.saved:w.save,data.saved?'▣':'▢',data.saved,loading?undefined:data.saveCount,()=>void update('save'))}
   {button(w.comment,'💬',false,undefined,onComments)}
   {button('Echo','↗',false,undefined,onEcho)}
   {loading?<ActivityIndicator size="small" color="#ddd"/>:null}
  </View>
  {!!error&&<Pressable accessibilityRole="button" onPress={()=>{setError('');const ctrl=new AbortController();void readReelEngagement(id,account,ctrl.signal,true).then(setData).catch(()=>setError(w.failed));}}><Text style={{color:'#ffb4b4',fontSize:11,textAlign:'center'}}>{error} · {w.retry}</Text></Pressable>}
 </View>;
}
