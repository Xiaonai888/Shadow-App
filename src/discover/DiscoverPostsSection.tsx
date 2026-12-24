/** Authenticated Discover timeline, bounded reader+author feed.
 * 10 per API call, 5-minute per-account memory cache, author cursor max 5 pages.
 * Reader feed has no cursor; never fabricate reader pagination.
 */
import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import {useAccount} from '../auth/AccountSession';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {getDiscoverFeedCache,loadDiscoverAuthorPosts,loadDiscoverReaderPosts,saveDiscoverFeedCache,type DiscoverFeedPage,type DiscoverFeedPost} from './discoverFeedApi';
import {buildDiscoverTimeline} from './discoverTimeline';
import {ReaderPostComposer} from './ReaderPostComposer';
import {DiscoverPostCard} from './DiscoverPostCard';
import type {Language} from '../ui/theme';
const locale:Record<Language,{posts:string;login:string;signIn:string;retry:string;failed:string;empty:string;more:string;loading:string;partial:string}>={
 km:{posts:'ប្រកាសថ្មីៗ',login:'សូមចូលគណនីដើម្បីមើល Post ក្នុង Discover',signIn:'ចូលគណនី',retry:'សាកម្ដងទៀត',failed:'មិនអាចផ្ទុក Post បាន',empty:'មិនទាន់មាន Post',more:'ផ្ទុក Post បន្ថែម',loading:'កំពុងផ្ទុក...',partial:'Post ខ្លះមិនអាចផ្ទុកបាន'},
 en:{posts:'Discover Posts',login:'Sign in to see your Discover feed',signIn:'Sign in',retry:'Retry',failed:'Could not load posts',empty:'No posts yet',more:'Load more posts',loading:'Loading...',partial:'Some posts could not be loaded'},
 zh:{posts:'发现动态',login:'登录查看发现动态',signIn:'登录',retry:'重试',failed:'无法加载帖子',empty:'暂无帖子',more:'加载更多',loading:'加载中...',partial:'部分帖子无法加载'},
 ja:{posts:'投稿を見つける',login:'ログインして投稿を見る',signIn:'ログイン',retry:'再試行',failed:'投稿を読み込めません',empty:'投稿なし',more:'もっと見る',loading:'読み込み中...',partial:'一部を読み込めませんでした'},
 ko:{posts:'발견 게시물',login:'로그인하여 게시물 보기',signIn:'로그인',retry:'다시 시도',failed:'게시물을 불러올 수 없음',empty:'게시물 없음',more:'게시물 더 보기',loading:'불러오는 중...',partial:'일부 게시물을 불러오지 못함'},
};
const EMPTY_AUTHOR:DiscoverFeedPage={posts:[],nextCursor:null,hasMore:false};
export function DiscoverPostsSection({active}:{active:boolean}){
 const {theme,language}=useAppState(),{account}=useAccount(),{open}=useNavigation();const w=locale[language];
 const [reader,setReader]=useState<DiscoverFeedPost[]>([]),[author,setAuthor]=useState<DiscoverFeedPage>(EMPTY_AUTHOR);
 const [loading,setLoading]=useState(false),[moreLoading,setMoreLoading]=useState(false),[error,setError]=useState(false),[partial,setPartial]=useState(false);
 const [revision,setRevision]=useState(0),[pageCount,setPageCount]=useState(1);
 const request=useRef<AbortController|null>(null),loadMoreRequest=useRef<AbortController|null>(null),lastManual=useRef(0),lastRevision=useRef(0);
 const activeAccount=account?.accountId||'';
 useEffect(()=>{
  request.current?.abort();loadMoreRequest.current?.abort();request.current=null;loadMoreRequest.current=null;
  if(!active||!account){setReader([]);setAuthor(EMPTY_AUTHOR);setLoading(false);setMoreLoading(false);setError(false);return;}
  const forced=revision!==lastRevision.current;lastRevision.current=revision;
  const cached=forced?null:getDiscoverFeedCache(account);
  if(cached){setReader(cached.reader);setAuthor(cached.author);setPageCount(1);setLoading(false);setError(false);return;}
  const controller=new AbortController();request.current=controller;setLoading(true);setError(false);setPartial(false);setPageCount(1);
  void Promise.allSettled([loadDiscoverReaderPosts(account,controller.signal),loadDiscoverAuthorPosts(account,controller.signal)]).then(results=>{
   if(controller.signal.aborted)return;
   const a=results[0].status==='fulfilled'?results[0].value:[];
   const b=results[1].status==='fulfilled'?results[1].value:EMPTY_AUTHOR;
   const failed=results.filter(x=>x.status==='rejected').length;
   setReader(a);setAuthor(b);setError(failed===2);setPartial(failed===1);
   if(failed===0)saveDiscoverFeedCache(account,a,b);
  }).finally(()=>{if(request.current===controller){request.current=null;setLoading(false);}});
  return()=>{controller.abort();loadMoreRequest.current?.abort();};
 },[active,activeAccount,account?.token,revision]);
 useEffect(()=>{if(active&&account&&!loading&&!error&&!partial&&(reader.length||author.posts.length))saveDiscoverFeedCache(account,reader,author);},[reader,author]);
 const timeline=useMemo(()=>buildDiscoverTimeline(author.posts,reader),[author,reader]);
 const retry=useCallback(()=>{if(Date.now()-lastManual.current<15000)return;lastManual.current=Date.now();setRevision(v=>v+1);},[]);
 const loadMore=useCallback(()=>{
  if(!active||!account||!author.hasMore||!author.nextCursor||pageCount>=5||request.current||loadMoreRequest.current)return;
  const controller=new AbortController();loadMoreRequest.current=controller;setMoreLoading(true);
  void loadDiscoverAuthorPosts(account,controller.signal,author.nextCursor).then(next=>{
   if(controller.signal.aborted)return;
   const seen=new Set(author.posts.map(post=>post.id));const merged=[...author.posts];
   for(const item of next.posts){if(!seen.has(item.id)){seen.add(item.id);merged.push(item);}}
   const latest={posts:merged.slice(0,50),nextCursor:next.nextCursor,hasMore:next.hasMore};
   setAuthor(latest);setPageCount(v=>v+1);setPartial(false);
   saveDiscoverFeedCache(account,reader,latest);
  }).catch(()=>{if(!controller.signal.aborted)setPartial(true);}).finally(()=>{if(loadMoreRequest.current===controller){loadMoreRequest.current=null;setMoreLoading(false);}});
 },[active,account?.accountId,account?.token,author,reader,pageCount]);
 return <View style={{gap:12}}>
  <Text style={{color:theme.text,fontSize:17,fontWeight:'800'}}>{w.posts}</Text>
  {active&&account?<ReaderPostComposer onPublished={()=>setRevision(v=>v+1)}/>:null}
  {!account?<View style={{alignItems:'center',gap:9,padding:15,borderWidth:1,borderColor:theme.border,borderRadius:12}}><Text style={{color:theme.secondary,textAlign:'center'}}>{w.login}</Text><Pressable accessibilityRole="button" onPress={()=>open('login')} style={{padding:12,borderRadius:9,backgroundColor:theme.soft}}><Text style={{color:theme.text,fontWeight:'700'}}>{w.signIn}</Text></Pressable></View>:
   loading?<ActivityIndicator color={theme.icon}/>:error?<Pressable accessibilityRole="button" onPress={retry}><Text style={{color:theme.danger}}>{w.failed} · {w.retry}</Text></Pressable>:
   <>
    {partial?<Pressable accessibilityRole="button" onPress={retry}><Text style={{color:theme.danger,fontSize:12}}>{w.partial} · {w.retry}</Text></Pressable>:null}
    {timeline.length===0?<Text style={{color:theme.muted,fontSize:12}}>{w.empty}</Text>:timeline.map(post=><DiscoverPostCard key={`${post.kind}:${post.id}`} post={post} update={patch=>{if(post.kind==='reader_post')setReader(old=>old.map(x=>x.id===post.id?{...x,...patch}:x));else setAuthor(old=>({...old,posts:old.posts.map(x=>x.id===post.id?{...x,...patch}:x)}));}}/>)}
    {author.hasMore&&pageCount<5?<Pressable accessibilityRole="button" disabled={moreLoading} onPress={loadMore} style={{padding:13,alignItems:'center',backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,borderRadius:10}}>{moreLoading?<ActivityIndicator color={theme.icon}/>:<Text style={{color:theme.link,fontWeight:'700'}}>{w.more}</Text>}</Pressable>:null}
   </>}
 </View>;
}
