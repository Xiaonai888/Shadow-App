/** Shadow Reels /fast: a vertically-paged public YouTube feed with one active player.
 * Web source: src/pages/FastReelsPage.jsx. Authenticated social actions/view-v2
 * are intentionally not sent until watch qualification and auth are implemented.
 */
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,FlatList,Image,Pressable,Text,View, type NativeSyntheticEvent,type NativeScrollEvent} from 'react-native';
import {useAppState} from '../core/AppState';
import {ReelsYouTubePlayer} from './ReelsYouTubePlayer';
import {loadReels,type Reel} from './reelsApi';
import {useAccount} from '../auth/AccountSession';
import {useNavigation} from '../core/Navigation';
import {ReelsEngagement} from './ReelsEngagement';
import {ReelsCommentsSheet} from './ReelsCommentsSheet';

const MAX_ITEMS=80;
const manualCooldown=30000;
const wording={
 km:{title:'សម្រាប់អ្នក',loading:'កំពុងផ្ទុកវីដេអូ...',empty:'មិនទាន់មានវីដេអូ',error:'មិនអាចទាញវីដេអូបាន',retry:'សាកម្ដងទៀត',more:'បង្ហាញបន្ថែម',refresh:'ផ្ទុកថ្មី',views:'មើល'},
 en:{title:'For You',loading:'Loading videos...',empty:'No videos yet',error:'Unable to load videos',retry:'Try again',more:'Load more',refresh:'Refresh',views:'views'},
 zh:{title:'为你推荐',loading:'加载视频中...',empty:'暂无视频',error:'无法加载视频',retry:'重试',more:'加载更多',refresh:'刷新',views:'观看'},
 ja:{title:'おすすめ',loading:'読み込み中...',empty:'動画がありません',error:'動画の読み込みに失敗',retry:'再試行',more:'さらに表示',refresh:'更新',views:'再生'},
 ko:{title:'추천',loading:'동영상 불러오는 중...',empty:'동영상 없음',error:'동영상 불러오기 실패',retry:'다시 시도',more:'더 보기',refresh:'새로고침',views:'조회'},
};
export function ReelsScreen({active}:{active:boolean}){
 const {language,t}=useAppState();const w=wording[language];
 const {account}=useAccount();const {open}=useNavigation();
 const [commentsVideo,setCommentsVideo]=useState<string|null>(null);
 const [items,setItems]=useState<Reel[]>([]);
 const [loading,setLoading]=useState(false),[error,setError]=useState(false),[hasMore,setHasMore]=useState(true);
 const [height,setHeight]=useState(350),[currentIndex,setCurrentIndex]=useState(0);
 const [dragging,setDragging]=useState(false),[muted,setMuted]=useState(true);
 const [foreground,setForeground]=useState(AppState.currentState!=='background');
 const offset=useRef(0),request=useRef<AbortController|null>(null),lastRequest=useRef(0),lastManual=useRef(0),dragTimeout=useRef<ReturnType<typeof setTimeout>|null>(null);
 const canPlay=active&&foreground&&!dragging&&!commentsVideo;
 const load=useCallback(async(force=false)=>{
  if(!active||!foreground||request.current||(!force&&!hasMore)||offset.current>=5000)return;
  if(!force&&Date.now()-lastRequest.current<3000)return;
  lastRequest.current=Date.now();const controller=new AbortController();request.current=controller;setLoading(true);setError(false);
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
    const start=offset.current;
    const page=await loadReels(start,controller.signal,force);
    if(controller.signal.aborted)return;
    offset.current=page.next;setHasMore(page.more);
    setItems(old=>{
      const next=force?[]:[...old];const seen=new Set(next.map(v=>v.id));
      for(const row of page.items){if(seen.has(row.id))continue;seen.add(row.id);next.push(row);if(next.length>=MAX_ITEMS)break;}
      if(next.length>=MAX_ITEMS)setHasMore(false);
      return next;
    });
  }catch{
    if(!controller.signal.aborted)setError(true);
  }finally{
    clearTimeout(timer);
    if(request.current===controller){request.current=null;setLoading(false);}
  }
 },[active,foreground,hasMore]);
 useEffect(()=>{
  const sub=AppState.addEventListener('change',s=>setForeground(s==='active'));
  return()=>sub.remove();
 },[]);
 useEffect(()=>{
   if(active&&foreground&&items.length===0&&hasMore&&!request.current)void load();
   if(!active||!foreground){request.current?.abort();request.current=null;setLoading(false);}
 },[active,foreground,items.length,hasMore,load]);
 useEffect(()=>()=>{request.current?.abort();if(dragTimeout.current)clearTimeout(dragTimeout.current);},[]);
 const refresh=()=>{
   if(request.current||Date.now()-lastManual.current<manualCooldown)return;
   lastManual.current=Date.now();offset.current=0;setCurrentIndex(0);setItems([]);setHasMore(true);setError(false);lastRequest.current=0;
   void load(true);
 };
 function scrolled(event:NativeSyntheticEvent<NativeScrollEvent>){
   const y=Math.max(0,event.nativeEvent.contentOffset.y);setCurrentIndex(Math.max(0,Math.min(items.length-1,Math.round(y/Math.max(1,height)))));
   setDragging(false);
 }
 function startDrag(){setDragging(true);if(dragTimeout.current)clearTimeout(dragTimeout.current);}
 function finishDrag(){if(dragTimeout.current)clearTimeout(dragTimeout.current);dragTimeout.current=setTimeout(()=>setDragging(false),500);}
 const action=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={fn} style={{paddingHorizontal:16,paddingVertical:11,borderRadius:18,backgroundColor:'#27272a'}}><Text style={{color:'white',fontWeight:'600',fontSize:13}}>{label}</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:'#09090b'}}>
  <View style={{minHeight:46,paddingHorizontal:16,backgroundColor:'#111114',flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
   <View style={{width:60}}/><Text style={{color:'white',fontSize:17,fontWeight:'700'}}>{t.reels} · {w.title}</Text>
   <Pressable accessibilityRole="button" accessibilityLabel={w.refresh} onPress={refresh} style={{width:60,alignItems:'flex-end',paddingVertical:8}}><Text style={{color:'#f4f4f5',fontSize:12}}>{w.refresh}</Text></Pressable>
  </View>
  <View style={{flex:1}} onLayout={e=>setHeight(Math.max(240,Math.round(e.nativeEvent.layout.height)))}>
   <FlatList data={items} keyExtractor={x=>x.id} style={{flex:1}} pagingEnabled
    snapToInterval={height} decelerationRate="fast" getItemLayout={(_,i)=>({length:height,offset:height*i,index:i})}
    initialNumToRender={1} maxToRenderPerBatch={2} windowSize={3} removeClippedSubviews={false}
    extraData={{currentIndex,canPlay,muted}}
    onScrollBeginDrag={startDrag} onScrollEndDrag={finishDrag} onMomentumScrollEnd={scrolled}
    onEndReached={()=>{if(hasMore&&items.length>0&&!loading&&items.length<MAX_ITEMS)void load();}}
    onEndReachedThreshold={0.5}
    renderItem={({item,index})=><View style={{height,backgroundColor:'#060607'}}>
      {canPlay&&index===currentIndex ?
        <ReelsYouTubePlayer key={item.id} reel={item} muted={muted} onMutedChange={setMuted} language={language}/>:
        <View style={{flex:1,justifyContent:'center',backgroundColor:'#050505'}}>
          <Image source={{uri:item.thumbnail}} resizeMode="contain" style={{width:'100%',height:'100%'}}/>
          <View style={{position:'absolute',alignSelf:'center',borderRadius:40,padding:13,backgroundColor:'rgba(0,0,0,0.6)'}}><Text style={{color:'white',fontSize:22}}>▶</Text></View>
        </View>
      }
      <View style={{backgroundColor:'#111114',paddingHorizontal:14,paddingVertical:10,minHeight:65,justifyContent:'center',gap:4}}>
        <Text numberOfLines={1} style={{fontSize:12,color:'#d4d4d8',fontWeight:'600'}}>{item.creator||'Shadow'}</Text>
        <Text numberOfLines={2} style={{fontSize:14,color:'white',fontWeight:'600'}}>{item.title}</Text>
        {item.views>0?<Text style={{color:'#a1a1aa',fontSize:10}}>{Math.floor(item.views).toLocaleString()} {w.views}</Text>:null}
      </View>
      {active&&foreground&&index===currentIndex?<ReelsEngagement key={`${item.id}:${account?.accountId||'guest'}`} id={item.id} account={account} active={active&&foreground} language={language} onLogin={()=>open('login')} onComments={()=>setCommentsVideo(item.id)}/>:null}
    </View>}
    ListEmptyComponent={<View style={{minHeight:height,alignItems:'center',justifyContent:'center',gap:14}}>
      {loading?<><ActivityIndicator color="white"/><Text style={{color:'#a1a1aa'}}>{w.loading}</Text></>:<Text style={{color:'#ddd'}}>{error?w.error:w.empty}</Text>}
      {error&&action(w.retry,()=>void load(true))}
    </View>}
    ListFooterComponent={items.length>0&&(hasMore||loading||error)?<View style={{minHeight:96,justifyContent:'center',alignItems:'center',gap:8}}>
      {loading?<ActivityIndicator color="white"/>:action(error?w.retry:w.more,()=>void load(error))}
    </View>:null}
   />
  </View>
  <ReelsCommentsSheet videoId={commentsVideo} account={account} language={language} onClose={()=>setCommentsVideo(null)} onLogin={()=>open('login')}/>
 </View>;
}
