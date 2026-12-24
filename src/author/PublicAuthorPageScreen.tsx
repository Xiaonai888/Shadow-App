/** Reader-facing public author profile from /api/authors/page/:username.
 * Owner's private AuthorProfileScreen is deliberately not reused.
 */
import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View} from 'react-native';
import {useAccount} from '../auth/AccountSession';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {changeAuthorFollow,validAuthorUsername} from '../reels/reelsFollowingApi';
const API='https://shadow-backend-kucw.onrender.com/api/authors/page/';
type AuthorPage={name:string;username:string;avatar:string;cover:string;bio:string;followers:number;stories:number;following:boolean;};
type Story={id:string;title:string;cover:string};
const asString=(value:unknown,max=280)=>typeof value==='string'?value.slice(0,max):'';
const asImage=(value:unknown)=>{
 const s=asString(value,2048);
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?s:'';}catch{return '';}
};
function parseAuthor(data:unknown):AuthorPage{
 if(!data||typeof data!=='object')throw Error('AUTHOR_RESPONSE_INVALID');
 const body=data as Record<string,unknown>;
 if(body.ok!==true||!body.author_page||typeof body.author_page!=='object')throw Error('AUTHOR_RESPONSE_INVALID');
 const row=body.author_page as Record<string,unknown>;
 const username=asString(row.page_username,60);
 if(!validAuthorUsername(username))throw Error('AUTHOR_RESPONSE_INVALID');
 const followers=Number(body.total_followers??row.total_followers),stories=Number(row.total_stories);
 return {username,name:asString(row.page_name,120)||username,avatar:asImage(row.avatar_url),cover:asImage(row.cover_url),bio:asString(row.bio,1000),followers:Number.isFinite(followers)?Math.max(0,followers):0,stories:Number.isFinite(stories)?Math.max(0,stories):0,following:body.is_following===true};
}
function parseStories(data:unknown):Story[]{
 if(!data||typeof data!=='object'||(data as any).ok!==true||!Array.isArray((data as any).works))throw Error('WORKS_RESPONSE_INVALID');
 return (data as any).works.slice(0,6).flatMap((row:any)=>row&&typeof row.id==='string'&&typeof row.title==='string'?[{id:row.id,title:row.title.slice(0,150),cover:asImage(row.cover_url)}]:[]);
}
export function PublicAuthorPageScreen({username,active}:{username:string;active:boolean}){
 const {account}=useAccount(),{theme,language}=useAppState(),{open,openStory}=useNavigation();
 const km=language==='km';
 const [author,setAuthor]=useState<AuthorPage|null>(null),[stories,setStories]=useState<Story[]>([]),[busy,setBusy]=useState(true),[error,setError]=useState(''),[working,setWorking]=useState(false);
 const followAbort=useRef<AbortController|null>(null);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  if(!active||!validAuthorUsername(username))return;
  const controller=new AbortController();setBusy(true);setError('');setAuthor(null);setStories([]);
  const timer=setTimeout(()=>controller.abort(),20000);
  const root=API+encodeURIComponent(username);
  const headers:Record<string,string>={Accept:'application/json'};
  if(account?.token)headers.Authorization=`Bearer ${account.token}`;
  (async()=>{
   try{
    const r=await fetch(`${root}?include_works=0`,{signal:controller.signal,headers});
    if(!r.ok)throw Error(`AUTHOR_HTTP_${r.status}`);
    const parsed=parseAuthor(await r.json());if(controller.signal.aborted)return;
    setAuthor(parsed);setBusy(false);
    const works=await fetch(`${root}/works?limit=6`,{signal:controller.signal,headers:{Accept:'application/json'}});
    if(!works.ok)throw Error(`WORKS_HTTP_${works.status}`);
    const list=parseStories(await works.json());if(!controller.signal.aborted)setStories(list);
   }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'AUTHOR_FETCH_FAILED');}
   finally{clearTimeout(timer);if(!controller.signal.aborted)setBusy(false);}
  })();
  return()=>{clearTimeout(timer);controller.abort();};
 },[username,active,account?.accountId,revision]);
 useEffect(()=>()=>followAbort.current?.abort(),[]);
 async function toggleFollow(){
  if(!author||working)return;
  if(!account){open('login');return;}
  const controller=new AbortController();followAbort.current=controller;setWorking(true);
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const target=!author.following;
   const result=await changeAuthorFollow(account,author.username,target,controller.signal);
   if(controller.signal.aborted)return;
   const total=Number(result.total_followers);
   setAuthor(current=>current?{...current,following:target,followers:Number.isFinite(total)?Math.max(0,total):current.followers+(target?1:-1)}:current);
   setError('');
  }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'FOLLOW_FAILED');}
  finally{clearTimeout(timer);if(followAbort.current===controller)followAbort.current=null;setWorking(false);}
 }
 return <ScrollView style={{flex:1,backgroundColor:theme.page}} contentContainerStyle={{paddingBottom:30}}>
  {busy&&!author?<ActivityIndicator style={{margin:30}} color={theme.icon}/>:null}
  {author?<>
   <View style={{height:155,backgroundColor:theme.soft}}>{author.cover?<Image source={{uri:author.cover}} resizeMode="cover" style={{width:'100%',height:'100%'}}/>:null}</View>
   <View style={{paddingHorizontal:18,paddingTop:14,gap:11}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
     <View style={{width:66,height:66,borderRadius:33,backgroundColor:theme.soft,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>{author.avatar?<Image source={{uri:author.avatar}} style={{width:66,height:66}}/>:<Text style={{color:theme.text,fontSize:26}}>{author.name.slice(0,1)}</Text>}</View>
     <View style={{flex:1}}><Text style={{color:theme.text,fontWeight:'700',fontSize:20}}>{author.name}</Text><Text style={{color:theme.muted}}>@{author.username}</Text></View>
    </View>
    {author.bio?<Text style={{color:theme.text,fontSize:14}}>{author.bio}</Text>:null}
    <Text style={{color:theme.muted,fontSize:12}}>{author.followers.toLocaleString()} {km?'អ្នកតាមដាន':'followers'} · {author.stories.toLocaleString()} {km?'រឿង':'stories'}</Text>
    <Pressable accessibilityRole="button" disabled={working} onPress={()=>void toggleFollow()} style={{minHeight:43,backgroundColor:author.following?theme.soft:theme.text,borderRadius:9,alignItems:'center',justifyContent:'center',opacity:working?0.5:1}}><Text style={{fontWeight:'600',color:author.following?theme.text:theme.page}}>{working?'…':author.following?(km?'កំពុងតាមដាន':'Following'):(km?'តាមដាន':'Follow')}</Text></Pressable>
    <Text style={{color:theme.text,fontWeight:'700',fontSize:17,marginTop:15}}>{km?'រឿងរបស់អ្នកនិពន្ធ':'Stories'}</Text>
    {stories.map(s=><Pressable key={s.id} accessibilityRole="button" onPress={()=>openStory(s.id)} style={{flexDirection:'row',gap:12,alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderBottomColor:theme.border}}>{s.cover?<Image source={{uri:s.cover}} style={{width:48,height:70,borderRadius:5}}/>:<View style={{width:48,height:70,backgroundColor:theme.soft,borderRadius:5}}/>}<Text numberOfLines={2} style={{flex:1,color:theme.text,fontSize:15}}>{s.title}</Text><Text style={{color:theme.muted}}>{'>'}</Text></Pressable>)}
    {!busy&&stories.length===0&&!error?<Text style={{color:theme.muted}}>{km?'មិនទាន់មានរឿង':'No stories yet'}</Text>:null}
   </View>
  </>:null}
  {error?<View style={{padding:20,gap:10}}><Text accessibilityRole="alert" style={{color:theme.danger}}>{km?'មិនអាចផ្ទុកទិន្នន័យបាន':'Unable to load author data'} · {error}</Text><Pressable accessibilityRole="button" onPress={()=>setRevision(v=>v+1)}><Text style={{color:theme.link}}>{km?'សាកម្ដងទៀត':'Retry'}</Text></Pressable></View>:null}
 </ScrollView>;
}
