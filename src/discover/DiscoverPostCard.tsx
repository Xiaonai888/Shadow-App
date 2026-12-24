/** Read-only post card for the authenticated Discover timeline.
 * Interaction writes are deferred until the exact native parity flows exist.
 */
import React,{useState,useRef,useEffect} from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {DiscoverFeedPost} from './discoverFeedApi';
import {useAccount} from '../auth/AccountSession';
import {reactPost} from './discoverPostActions';
import {DiscoverPostActionSheet} from './DiscoverPostActionSheet';
import type {Language} from '../ui/theme';
const labels:Record<Language,{author:string;reader:string;echo:string;music:string;more:string;less:string;comments:string;likes:string;shares:string}>={
 km:{author:'អ្នកនិពន្ធ',reader:'អ្នកអាន',echo:'Echo',music:'តន្ត្រី',more:'បន្ថែម',less:'បង្ហាញតិច',comments:'មតិ',likes:'ចូលចិត្ត',shares:'Echo'},
 en:{author:'Author',reader:'Reader',echo:'Echo',music:'Music',more:'More',less:'Less',comments:'Comments',likes:'Likes',shares:'Echoes'},
 zh:{author:'作者',reader:'读者',echo:'转发',music:'音乐',more:'更多',less:'收起',comments:'评论',likes:'喜欢',shares:'转发'},
 ja:{author:'作者',reader:'読者',echo:'Echo',music:'音楽',more:'もっと見る',less:'閉じる',comments:'コメント',likes:'いいね',shares:'Echo'},
 ko:{author:'작가',reader:'독자',echo:'Echo',music:'음악',more:'더 보기',less:'접기',comments:'댓글',likes:'좋아요',shares:'Echo'},
};
function timeText(date:string,lang:Language){
 const ms=Date.parse(date);if(!Number.isFinite(ms))return '';
 const age=Math.max(0,Date.now()-ms),min=Math.floor(age/60000);
 if(min<60)return min<1?'·':`${min}m`;
 if(min<1440)return `${Math.floor(min/60)}h`;
 if(min<10080)return `${Math.floor(min/1440)}d`;
 try{return new Date(ms).toLocaleDateString(lang==='km'?'en-GB':lang,{month:'short',day:'numeric'});}catch{return '';}
}
export function DiscoverPostCard({post,update}:{post:DiscoverFeedPost;update:(patch:Partial<DiscoverFeedPost>)=>void}){
 const {theme,language}=useAppState();const {openPublicAuthor}=useNavigation();const w=labels[language];
 const {account}=useAccount();const [mode,setMode]=useState<'comments'|'echo'|null>(null),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>request.current?.abort(),[account?.token,post.id]);
 async function react(){if(!account||request.current||post.isEcho)return;const c=new AbortController();request.current=c;setBusy(true);setFailed(false);try{const d=await reactPost(account,post,c.signal);if(!c.signal.aborted)update({likes:Number(d.like_count??d.post?.like_count??post.likes),myReaction:d.reaction_type??d.post?.my_reaction??null});}catch{if(!c.signal.aborted)setFailed(true);}finally{request.current=null;if(!c.signal.aborted)setBusy(false);}}
 const [expanded,setExpanded]=useState(false);
 const isAuthor=post.kind==='author_post';const canOpenAuthor=isAuthor&&Boolean(post.ownerUsername);
 const title=post.isEcho?`${w.echo} · ${isAuthor?w.author:w.reader}`:post.postType==='music'?w.music:(isAuthor?w.author:w.reader);
 const header=<View style={{flexDirection:'row',alignItems:'center',gap:10}}>
  {post.avatar?<Image source={{uri:post.avatar}} style={{width:39,height:39,borderRadius:20}}/>:<View style={{width:39,height:39,borderRadius:20,backgroundColor:theme.soft,alignItems:'center',justifyContent:'center'}}><Text style={{color:theme.secondary}}>◉</Text></View>}
  <View style={{flex:1}}><Text numberOfLines={1} style={{color:theme.text,fontWeight:'700',fontSize:14}}>{post.ownerName}{canOpenAuthor?' >':''}</Text><Text style={{color:theme.muted,fontSize:11}}>{title} · {timeText(post.createdAt,language)}</Text></View>
  {failed&&<Text style={{color:theme.danger}}>Request failed</Text>}
  {mode&&<DiscoverPostActionSheet post={post} mode={mode} close={()=>setMode(null)} update={update}/>}
 </View>;
 return <View style={{padding:13,gap:10,borderRadius:10,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border}}>
  {canOpenAuthor?<Pressable accessibilityRole="button" accessibilityLabel={post.ownerName} onPress={()=>openPublicAuthor(post.ownerUsername)}>{header}</Pressable>:header}
  {!!post.content&&<View style={{gap:4}}><Text numberOfLines={expanded?undefined:7} style={{color:theme.text,fontSize:14,lineHeight:22}}>{post.content}</Text>{post.content.length>220&&<Pressable accessibilityRole="button" onPress={()=>setExpanded(x=>!x)} style={{alignSelf:'flex-start',paddingVertical:5}}><Text style={{color:theme.link,fontSize:12}}>{expanded?w.less:w.more}</Text></Pressable>}</View>}
  {post.images.length>0&&<View style={{gap:7}}>{post.images.slice(0,3).map((uri,index)=><Image key={`${post.id}:${index}`} source={{uri}} resizeMode="cover" style={{width:'100%',height:index===0?240:160,borderRadius:9,backgroundColor:theme.soft}}/>)}</View>}
  <View style={{flexDirection:'row',gap:17,alignItems:'center',paddingTop:4,borderTopWidth:1,borderTopColor:theme.border}}>
   <Pressable disabled={busy||post.isEcho} onPress={react}><Text style={{color:post.myReaction?theme.link:theme.secondary,fontSize:12}}>{post.myReaction?'♥':'♡'} {post.likes} {w.likes}</Text></Pressable>
   <Pressable disabled={post.isEcho} onPress={()=>setMode('comments')}><Text style={{color:theme.secondary,fontSize:12}}>◯ {post.comments} {w.comments}</Text></Pressable>
   <Pressable disabled={post.isEcho} onPress={()=>setMode('echo')}><Text style={{color:theme.secondary,fontSize:12}}>↗ {post.echoes} {w.shares}</Text></Pressable>
  </View>
  {failed&&<Text style={{color:theme.danger}}>Request failed</Text>}
  {mode&&<DiscoverPostActionSheet post={post} mode={mode} close={()=>setMode(null)} update={update}/>}
 </View>;
}
