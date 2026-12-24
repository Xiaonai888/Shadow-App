/** Shadow /fast reader reels: For You and Following, matching Web FastReelsPage.
 * Following filters the already-paginated public feed by server-verified author page usernames.
 * Private follow status is never persisted; view V2 sends fast only after actual player state confirms playback.
 */
import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,AppState,FlatList,Image,Pressable,Text,View,type NativeSyntheticEvent,type NativeScrollEvent} from 'react-native';
import {useAccount} from '../auth/AccountSession';
import {useNavigation} from '../core/Navigation';
import {useAppState} from '../core/AppState';
import {ReelsYouTubePlayer} from './ReelsYouTubePlayer';
import {loadReels,type Reel} from './reelsApi';
import {ReelsEngagement} from './ReelsEngagement';
import {ReelsCommentsSheet} from './ReelsCommentsSheet';
import {fetchFollowedAuthors,changeAuthorFollow,validAuthorUsername} from './reelsFollowingApi';
import {ReelsSettingsSheet} from './ReelsSettingsSheet';
import {ReelsEchoSheet} from './ReelsEchoSheet';
import {reportFastReelView} from './reelsViewApi';

const MAX_ITEMS=80;
const manualCooldown=30000;
type Tab='forYou'|'following';
const wording={
 km:{forYou:'សម្រាប់អ្នក',following:'កំពុងតាមដាន',loading:'កំពុងផ្ទុកវីដេអូ...',empty:'មិនទាន់មានវីដេអូ',error:'មិនអាចទាញវីដេអូបាន',retry:'សាកម្ដងទៀត',more:'បង្ហាញបន្ថែម',refresh:'ផ្ទុកថ្មី',views:'មើល',follow:'តាមដាន',unfollow:'ឈប់តាមដាន',login:'សូមចូលគណនីដើម្បីមើល Following',none:'មិនទាន់មាន Reel ពីអ្នកនិពន្ធដែលអ្នក Follow',followError:'មិនអាចទាញបញ្ជី Following បាន',openAuthor:'មើលទំព័រអ្នកនិពន្ធ'},
 en:{forYou:'For You',following:'Following',loading:'Loading videos...',empty:'No videos yet',error:'Unable to load videos',retry:'Try again',more:'Load more',refresh:'Refresh',views:'views',follow:'Follow',unfollow:'Unfollow',login:'Sign in to see Following',none:'No Reels from followed authors in the loaded feed',followError:'Could not load followed authors',openAuthor:'View author page'},
 zh:{forYou:'为你推荐',following:'关注',loading:'加载视频中...',empty:'暂无视频',error:'无法加载视频',retry:'重试',more:'加载更多',refresh:'刷新',views:'观看',follow:'关注',unfollow:'取消关注',login:'请登录以查看关注',none:'已加载的视频中暂无关注作者的内容',followError:'无法加载关注列表',openAuthor:'作者主页'},
 ja:{forYou:'おすすめ',following:'フォロー中',loading:'読み込み中...',empty:'動画がありません',error:'動画の読み込みに失敗',retry:'再試行',more:'さらに表示',refresh:'更新',views:'再生',follow:'フォロー',unfollow:'フォロー解除',login:'ログインしてフォロー中を見る',none:'読み込まれた動画にフォロー中の作者はいません',followError:'フォロー中の作者の取得に失敗',openAuthor:'作者ページ'},
 ko:{forYou:'추천',following:'팔로잉',loading:'동영상 불러오는 중...',empty:'동영상 없음',error:'동영상 불러오기 실패',retry:'다시 시도',more:'더 보기',refresh:'새로고침',views:'조회',follow:'팔로우',unfollow:'팔로우 취소',login:'로그인하여 팔로잉 보기',none:'불러온 영상에 팔로우한 작가의 Reel이 없습니다',followError:'팔로우 목록을 불러오지 못함',openAuthor:'작가 페이지'},
};
export function ReelsScreen({active}:{active:boolean}){
 const {language,t}=useAppState(),w=wording[language];
 const {account}=useAccount(),{open,openPublicAuthor}=useNavigation();
 const [settings,setSettings]=useState(false),[speed,setSpeed]=useState(1),[autoNext,setAutoNext]=useState(false);
 const [tab,setTab]=useState<Tab>('forYou');
 const [commentsVideo,setCommentsVideo]=useState<string|null>(null);
 const [echoVideo,setEchoVideo]=useState<string|null>(null);
 const [items,setItems]=useState<Reel[]>([]);
 const [loading,setLoading]=useState(false),[error,setError]=useState(false),[hasMore,setHasMore]=useState(true);
 const [height,setHeight]=useState(350),[currentIndex,setCurrentIndex]=useState(0);
 const [dragging,setDragging]=useState(false),[muted,setMuted]=useState(true);
 const [foreground,setForeground]=useState(AppState.currentState!=='background');
 const [following,setFollowing]=useState<Set<string>>(new Set());
 const [followingLoaded,setFollowingLoaded]=useState(false),[followingLoading,setFollowingLoading]=useState(false),[followingError,setFollowingError]=useState('');
 const [followBusy,setFollowBusy]=useState('');
 const offset=useRef(0),request=useRef<AbortController|null>(null),lastRequest=useRef(0),lastManual=useRef(0),dragTimeout=useRef<ReturnType<typeof setTimeout>|null>(null);
 const followRequest=useRef<AbortController|null>(null),followWrite=useRef<AbortController|null>(null);
 const followingLoadedAt=useRef(0),lastAccount=useRef(account?.accountId||'');
 const listRef=useRef<FlatList<Reel>>(null);
 const canPlay=active&&foreground&&!dragging&&!commentsVideo&&!echoVideo;
 // Only a verified YouTube player event starts a view request; no scroll-based views.
 const viewAbort=useRef<AbortController|null>(null);
 const viewReported=useRef(new Set<string>());
 const qualifiedReported=useRef(new Set<string>());
 const requiresQualified=useRef(new Set<string>());
 const qualifiedCandidate=useRef(new Map<string,{seconds:number;duration:number}>());
 const onActualPlayback=useCallback((id:string)=>{
  if(!active||!foreground||!account||commentsVideo||echoVideo||dragging||viewReported.current.has(id))return;
  viewReported.current.add(id);
  const controller=new AbortController();viewAbort.current?.abort();viewAbort.current=controller;
  void reportFastReelView(id,account,controller.signal,'fast').then(receipt=>{
   if(controller.signal.aborted||!receipt)return;
   setItems(old=>old.map(item=>item.id===id?{...item,views:receipt.viewCount}:item));
   if(receipt.requiresQualified){
    requiresQualified.current.add(id);
    const candidate=qualifiedCandidate.current.get(id);
    if(candidate&&!qualifiedReported.current.has(id)){
     qualifiedReported.current.add(id);qualifiedCandidate.current.delete(id);
     void reportFastReelView(id,account,undefined,'qualified',candidate).then(qualified=>{
      if(qualified)setItems(old=>old.map(item=>item.id===id?{...item,views:qualified.viewCount}:item));
     }).catch(()=>{/* No automatic retry. */});
    }
   }
  }).catch(()=>{/* No retries on rejected or unavailable view V2. */}).finally(()=>{if(viewAbort.current===controller)viewAbort.current=null;});
 },[active,foreground,account?.accountId,account?.token,commentsVideo,echoVideo,dragging]);
 const onQualifiedPlayback=useCallback((id:string,watched:number,duration:number)=>{
  if(!active||!foreground||!account||commentsVideo||echoVideo||dragging||qualifiedReported.current.has(id))return;
  const candidate={seconds:watched,duration};
  if(!requiresQualified.current.has(id)){
   // Wait for the fast-view receipt, rather than sending unnecessary qualified requests.
   qualifiedCandidate.current.set(id,candidate);return;
  }
  qualifiedReported.current.add(id);qualifiedCandidate.current.delete(id);
  void reportFastReelView(id,account,undefined,'qualified',candidate).then(receipt=>{
   if(receipt)setItems(old=>old.map(item=>item.id===id?{...item,views:receipt.viewCount}:item));
  }).catch(()=>{/* Best effort; server quotas remain authoritative. */});
 },[active,foreground,account?.accountId,account?.token,commentsVideo,echoVideo,dragging]);
 const load=useCallback(async(force=false)=>{
  if(!active||!foreground||request.current||(!force&&!hasMore)||offset.current>=5000)return;
  if(!force&&Date.now()-lastRequest.current<3000)return;
  lastRequest.current=Date.now();const controller=new AbortController();request.current=controller;setLoading(true);setError(false);
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const page=await loadReels(offset.current,controller.signal,force);
   if(controller.signal.aborted)return;
   offset.current=page.next;setHasMore(page.more);
   setItems(old=>{
    const next=force?[]:[...old],seen=new Set(next.map(v=>v.id));
    for(const row of page.items){if(seen.has(row.id))continue;seen.add(row.id);next.push(row);if(next.length>=MAX_ITEMS)break;}
    if(next.length>=MAX_ITEMS)setHasMore(false);
    return next;
   });
  }catch{if(!controller.signal.aborted)setError(true);}
  finally{clearTimeout(timer);if(request.current===controller){request.current=null;setLoading(false);}}
 },[active,foreground,hasMore]);
 const loadFollowing=useCallback(async(force=false)=>{
  if(!active||!foreground||!account||followRequest.current)return;
  if(!force&&followingLoaded&&Date.now()-followingLoadedAt.current<5*60*1000)return;
  const controller=new AbortController();followRequest.current=controller;setFollowingLoading(true);setFollowingError('');
  try{
   const list=await fetchFollowedAuthors(account,controller.signal);
   if(controller.signal.aborted)return;
   setFollowing(new Set(list.authors.map(a=>a.username)));setFollowingLoaded(true);followingLoadedAt.current=Date.now();
  }catch{if(!controller.signal.aborted){setFollowingError(w.followError);setFollowingLoaded(false);}}
  finally{if(followRequest.current===controller){followRequest.current=null;setFollowingLoading(false);}}
 },[active,foreground,account?.accountId,account?.token,followingLoaded,w.followError]);
 useEffect(()=>{
  const sub=AppState.addEventListener('change',s=>setForeground(s==='active'));
  return()=>sub.remove();
 },[]);
 useEffect(()=>{
  if(active&&foreground&&items.length===0&&hasMore&&!request.current)void load();
  if(!active||!foreground){request.current?.abort();request.current=null;setLoading(false);viewAbort.current?.abort();viewAbort.current=null;followRequest.current?.abort();followRequest.current=null;setFollowingLoading(false);followWrite.current?.abort();followWrite.current=null;setFollowBusy('');}
 },[active,foreground,items.length,hasMore,load]);
 useEffect(()=>{
  const key=account?.accountId||'';
  if(lastAccount.current===key)return;
  lastAccount.current=key;followRequest.current?.abort();followWrite.current?.abort();followRequest.current=null;followWrite.current=null;
  setFollowing(new Set());setFollowingLoaded(false);followingLoadedAt.current=0;setFollowingError('');setFollowBusy('');viewReported.current.clear();qualifiedReported.current.clear();requiresQualified.current.clear();qualifiedCandidate.current.clear();viewAbort.current?.abort();
 },[account?.accountId]);
 useEffect(()=>{
  if(account&&active&&foreground&&!followingLoaded&&!followingLoading&&!followingError)void loadFollowing();
 },[account?.accountId,active,foreground,followingLoaded,followingLoading,followingError,loadFollowing]);
 useEffect(()=>()=>{request.current?.abort();viewAbort.current?.abort();followRequest.current?.abort();followWrite.current?.abort();if(dragTimeout.current)clearTimeout(dragTimeout.current);},[]);
 const visible=useMemo(()=>tab==='forYou'?items:account&&followingLoaded?items.filter(v=>v.creatorUsername&&following.has(v.creatorUsername.toLowerCase())):[],[tab,items,following,followingLoaded,account?.accountId]);
 useEffect(()=>{setCurrentIndex(v=>Math.min(v,Math.max(0,visible.length-1)));},[visible.length]);
 function switchTab(next:Tab){
  if(tab===next)return;
  setTab(next);setCurrentIndex(0);setCommentsVideo(null);setEchoVideo(null);setDragging(false);viewAbort.current?.abort();
  try{listRef.current?.scrollToOffset({offset:0,animated:false});}catch{/* list may be empty */}
 }
 function refresh(){
  if(request.current||Date.now()-lastManual.current<manualCooldown)return;
  lastManual.current=Date.now();listRef.current?.scrollToOffset({offset:0,animated:false});offset.current=0;setCurrentIndex(0);setItems([]);setHasMore(true);setError(false);lastRequest.current=0;
  if(tab==='following'&&account){setFollowingLoaded(false);followingLoadedAt.current=0;setFollowingError('');}
  void load(true);
 }
 function scrolled(event:NativeSyntheticEvent<NativeScrollEvent>){
  const y=Math.max(0,event.nativeEvent.contentOffset.y);
  setCurrentIndex(Math.max(0,Math.min(visible.length-1,Math.round(y/Math.max(1,height)))));setDragging(false);
 }
 function startDrag(){setDragging(true);if(dragTimeout.current)clearTimeout(dragTimeout.current);}
 function finishDrag(){if(dragTimeout.current)clearTimeout(dragTimeout.current);dragTimeout.current=setTimeout(()=>setDragging(false),500);}
 function openAuthor(username:string){
  if(!validAuthorUsername(username))return;
  // Refresh follow state on return, including a follow/unfollow made on the author page.
  setFollowingLoaded(false);followingLoadedAt.current=0;
  openPublicAuthor(username);
 }
 async function toggleFollow(item:Reel){
  if(!item.creatorUsername||followBusy)return;
  if(!account){open('login');return;}
  const username=item.creatorUsername.toLowerCase(),target=!following.has(username);
  const controller=new AbortController();followWrite.current=controller;setFollowBusy(username);setFollowingError('');
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
   await changeAuthorFollow(account,username,target,controller.signal);
   if(controller.signal.aborted)return;
   setFollowing(old=>{const next=new Set(old);if(target)next.add(username);else next.delete(username);return next;});
   // The following list is now stale; on next open of Following revalidate it.
   if(followingLoaded)followingLoadedAt.current=Date.now();
   if(tab==='following'&&!target){setCurrentIndex(0);try{listRef.current?.scrollToOffset({offset:0,animated:false});}catch{}}
  }catch{if(!controller.signal.aborted)setFollowingError(w.followError);}
  finally{clearTimeout(timer);if(followWrite.current===controller)followWrite.current=null;setFollowBusy('');}
 }
 const action=(label:string,fn:()=>void)=><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={fn} style={{paddingHorizontal:16,paddingVertical:11,borderRadius:18,backgroundColor:'#27272a'}}><Text style={{color:'white',fontWeight:'600',fontSize:13}}>{label}</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:'#09090b'}}>
  <View style={{minHeight:50,flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:15,backgroundColor:'#111114'}}>
   <View style={{width:69,flexDirection:'row',alignItems:'center',gap:7}}>
    <Pressable accessibilityRole="button" accessibilityLabel={language==='km'?'ស្វែងរក':'Search'} onPress={()=>{setCommentsVideo(null);setEchoVideo(null);setSettings(false);open('search');}} style={{minWidth:34,minHeight:44,justifyContent:'center'}}><Text style={{color:'white',fontSize:23}}>⌕</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Reels settings" onPress={()=>setSettings(true)} style={{minWidth:28,minHeight:44,justifyContent:'center'}}><Text style={{color:'white',fontSize:21}}>⚙</Text></Pressable>
   </View>
   <View style={{flexDirection:'row',gap:22,alignItems:'center'}}>
    {(['following','forYou'] as const).map(k=><Pressable key={k} accessibilityRole="tab" accessibilityState={{selected:tab===k}} onPress={()=>switchTab(k)} style={{minHeight:45,justifyContent:'center',borderBottomWidth:tab===k?2:0,borderBottomColor:'#fff'}}><Text style={{color:tab===k?'white':'#a1a1aa',fontSize:16,fontWeight:tab===k?'700':'500'}}>{w[k]}</Text></Pressable>)}
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel={w.refresh} onPress={refresh} style={{width:58,alignItems:'flex-end',paddingVertical:10}}><Text style={{color:'#f4f4f5',fontSize:12}}>{w.refresh}</Text></Pressable>
  </View>
  {followingError&&<Pressable onPress={()=>void loadFollowing(true)} accessibilityRole="button" style={{padding:7,backgroundColor:'#341e1e'}}><Text style={{color:'white',textAlign:'center',fontSize:12}}>{followingError} · {w.retry}</Text></Pressable>}
  <View style={{flex:1}} onLayout={e=>setHeight(Math.max(240,Math.round(e.nativeEvent.layout.height)))}>
   <FlatList ref={listRef} data={visible} keyExtractor={x=>x.id} style={{flex:1}} pagingEnabled
    snapToInterval={height} decelerationRate="fast" getItemLayout={(_,i)=>({length:height,offset:height*i,index:i})}
    initialNumToRender={1} maxToRenderPerBatch={2} windowSize={3} removeClippedSubviews={false}
    extraData={{currentIndex,canPlay,muted,following,followBusy,speed,autoNext}}
    onScrollBeginDrag={startDrag} onScrollEndDrag={finishDrag} onMomentumScrollEnd={scrolled}
    onEndReached={()=>{if(hasMore&&visible.length>0&&!loading&&items.length<MAX_ITEMS)void load();}}
    onEndReachedThreshold={0.4}
    renderItem={({item,index})=><View style={{height,backgroundColor:'#060607'}}>
      {canPlay&&index===currentIndex?
       <ReelsYouTubePlayer key={item.id} reel={item} muted={muted} onMutedChange={setMuted} language={language} speed={speed} onEnded={()=>{if(autoNext&&index+1<visible.length){setCurrentIndex(index+1);listRef.current?.scrollToOffset({offset:(index+1)*height,animated:true});}}} onPlaying={()=>onActualPlayback(item.id)} onQualifiedWatch={(seconds,duration)=>onQualifiedPlayback(item.id,seconds,duration)}/>:
       <View style={{flex:1,justifyContent:'center',backgroundColor:'#050505'}}><Image source={{uri:item.thumbnail}} resizeMode="contain" style={{width:'100%',height:'100%'}}/><View style={{position:'absolute',alignSelf:'center',borderRadius:40,padding:13,backgroundColor:'rgba(0,0,0,0.6)'}}><Text style={{color:'white',fontSize:22}}>▶</Text></View></View>}
      <View style={{backgroundColor:'#111114',paddingHorizontal:14,paddingVertical:8,minHeight:68,justifyContent:'center',gap:4}}>
       <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
        {item.creatorUsername?<Pressable accessibilityRole="button" accessibilityLabel={w.openAuthor} onPress={()=>openAuthor(item.creatorUsername)} style={{flex:1,paddingVertical:5}}><Text numberOfLines={1} style={{fontSize:12,color:'white',fontWeight:'600'}}>{item.creator||`@${item.creatorUsername}`} {'>'}</Text></Pressable>:<Text style={{flex:1,color:'#ddd',fontSize:12}}>{item.creator||'Shadow'}</Text>}
        {item.creatorUsername&&account&&(!following.has(item.creatorUsername.toLowerCase())||tab==='following')?<Pressable accessibilityRole="button" disabled={Boolean(followBusy)} onPress={()=>void toggleFollow(item)} style={{paddingVertical:6,paddingHorizontal:10,borderRadius:14,backgroundColor:'#27272a'}}><Text style={{color:'white',fontSize:11}}>{followBusy===item.creatorUsername?'…':following.has(item.creatorUsername.toLowerCase())?w.unfollow:w.follow}</Text></Pressable>:null}
        {item.creatorUsername&&!account?<Pressable accessibilityRole="button" onPress={()=>open('login')}><Text style={{color:'#facc15',fontSize:12}}>{w.follow}</Text></Pressable>:null}
       </View>
       <Text numberOfLines={2} style={{fontSize:14,color:'white',fontWeight:'600'}}>{item.title}</Text>
       {item.views>0?<Text style={{color:'#a1a1aa',fontSize:10}}>{Math.floor(item.views).toLocaleString()} {w.views}</Text>:null}
      </View>
      {active&&foreground&&index===currentIndex?<ReelsEngagement key={`${item.id}:${account?.accountId||'guest'}`} id={item.id} account={account} active={active&&foreground} language={language} onLogin={()=>open('login')} onComments={()=>setCommentsVideo(item.id)} onEcho={()=>setEchoVideo(item.id)}/>:null}
    </View>}
    ListEmptyComponent={<View style={{minHeight:height,alignItems:'center',justifyContent:'center',gap:14,paddingHorizontal:22}}>
     {loading||followingLoading?<><ActivityIndicator color="white"/><Text style={{color:'#a1a1aa'}}>{w.loading}</Text></>:<Text style={{color:'#ddd',textAlign:'center'}}>{tab==='following'&&!account?w.login:tab==='following'?w.none:error?w.error:w.empty}</Text>}
     {tab==='following'&&!account? action(language==='km'?'ចូលគណនី':'Log in',()=>open('login')):tab==='following'&&!followingLoaded?account?action(w.retry,()=>void loadFollowing(true)):null:null}
     {tab==='following'&&followingLoaded&&following.size>0&&hasMore&&items.length<MAX_ITEMS?action(w.more,()=>void load()):null}
     {tab==='forYou'&&error?action(w.retry,()=>void load(true)):null}
    </View>}
    ListFooterComponent={visible.length>0&&(hasMore||loading||error)?<View style={{minHeight:96,justifyContent:'center',alignItems:'center',gap:8}}>{loading?<ActivityIndicator color="white"/>:action(error?w.retry:w.more,()=>void load(error))}</View>:null}/>
  </View>
  <ReelsCommentsSheet videoId={commentsVideo} account={account} language={language} onClose={()=>setCommentsVideo(null)} onLogin={()=>open('login')}/>
  <ReelsSettingsSheet visible={settings&&active&&foreground} language={language} speed={speed} onSpeed={setSpeed} autoNext={autoNext} onAutoNext={setAutoNext} youtubeId={visible[currentIndex]?.youtubeId} onClose={()=>setSettings(false)}/>
  <ReelsEchoSheet videoId={echoVideo} account={account} language={language} onClose={()=>setEchoVideo(null)} onLogin={()=>open('login')}/>
 </View>;
}
