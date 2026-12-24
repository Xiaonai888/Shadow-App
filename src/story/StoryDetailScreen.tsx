import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,Text,ScrollView,RefreshControl,Pressable,ActivityIndicator,AppState} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {usePageRefresh} from '../core/usePageRefresh';
import {useAccount} from '../auth/AccountSession';
import {sessionRequest} from '../auth/sessionRequest';
import {readHistory} from '../reading/historyRuntime';
import {cachedStory,loadStory} from './storyApi';
import {EpisodeList} from './EpisodeList';
import {StoryDetailHero} from './StoryDetailHero';
import {StoryDetailStats,StoryDetailInfo} from './StoryDetailSections';
import {StoryDetailBottomBar} from './StoryDetailBottomBar';
import type {EpisodeItem} from './storyTypes';

const API='https://shadow-backend-kucw.onrender.com';
type Props={storyId:string;onOpenEpisode?:(item:EpisodeItem)=>void};
export function StoryDetailScreen(props:Props){return <Detail key={props.storyId} {...props}/>;}
function Detail({storyId,onOpenEpisode}:Props){
 const {theme,t,styles}=useAppState();
 const {route,open}=useNavigation();const visible=route.name==='story';
 const {account}=useAccount();
 const [data,setData]=useState(()=>cachedStory(storyId));
 const [error,setError]=useState(false),[busy,setBusy]=useState(false);
 const mounted=useRef(false),flight=useRef<Promise<void>|null>(null);
 const [lastEpisodeId,setLastEpisodeId]=useState<string|null>(null);
 const [subscription,setSubscription]=useState<{owner:string;value:boolean}|null>(null);
 const [saving,setSaving]=useState(false);
 const [subscriptionError,setSubscriptionError]=useState(false);
 const owner=account?`${account.accountId}:${storyId}`:null;
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const load=useCallback((force=false)=>{
  if(flight.current)return flight.current;
  setBusy(true);setError(false);
  const job=loadStory(storyId,force)
   .then(v=>{if(mounted.current)setData(v);})
   .catch(e=>{if(mounted.current){setError(true);if(e instanceof Error&&/^(HTTP_40[134]|INVALID_RESPONSE)$/.test(e.message))setData(null);}})
   .finally(()=>{flight.current=null;if(mounted.current)setBusy(false);});
  flight.current=job;return job;
 },[storyId]);
 const {refreshing,refresh}=usePageRefresh(()=>load(true));
 useEffect(()=>{
  if(!visible)return;
  void load();
  const sub=AppState.addEventListener('change',s=>{if(s==='active')void load();});
  return()=>sub.remove();
 },[visible,load]);

 // The Web uses a last-read episode. Native uses the existing authorized reading-progress API.
 useEffect(()=>{
  let live=true;
  setLastEpisodeId(null);
  if(visible&&account){
   void readHistory(account,'').then(rows=>{
    if(!live)return;
    setLastEpisodeId(rows.find(item=>item.storyId===storyId)?.episodeId??null);
   }).catch(()=>{});
  }
  return()=>{live=false;};
 },[visible,account?.accountId,account?.token,storyId]);

 // The same owner-only status endpoint used by Web StoryDetailPage.jsx.
 useEffect(()=>{
  let live=true;
  setSubscription(null);setSubscriptionError(false);setSaving(false);
  if(!visible||!account||!owner)return()=>{live=false;};
  const request=sessionRequest();
  void (async()=>{
   try{
    request.assertCurrent();
    const response=await fetch(`${API}/api/reader/story-detail-status/${storyId}`,{
     method:'GET',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},signal:request.signal,
    });
    request.assertCurrent();
    const body:unknown=await response.json();
    request.assertCurrent();
    if(!response.ok||!body||typeof body!=='object'||(body as {ok?:boolean}).ok===false)throw Error('STATUS_UNAVAILABLE');
    if(live)setSubscription({owner,value:Boolean((body as {subscribed?:unknown}).subscribed)});
   }catch{if(live&&!request.signal.aborted)setSubscriptionError(true);}
   finally{request.dispose();}
  })();
  return()=>{live=false;request.dispose();};
 },[visible,owner,account?.token,storyId]);

 const toggleSubscribe=useCallback(()=>{
  if(!account){open('login');return;}
  if(!owner||subscription?.owner!==owner||saving)return;
  const old=subscription.value;
  const request=sessionRequest();
  setSaving(true);setSubscription({owner,value:!old});setSubscriptionError(false);
  void (async()=>{
   try{
    request.assertCurrent();
    const response=await fetch(`${API}/api/reader/subscriptions/${storyId}`,{
     method:old?'DELETE':'POST',
     headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},
     signal:request.signal,
    });
    request.assertCurrent();
    const body:unknown=await response.json().catch(()=>({}));
    request.assertCurrent();
    if(!response.ok||(body&&typeof body==='object'&&(body as {ok?:boolean}).ok===false))throw Error('SUBSCRIPTION_FAILED');
   }catch{
    if(!request.signal.aborted){setSubscription({owner,value:old});setSubscriptionError(true);}
   }finally{request.dispose();if(!request.signal.aborted)setSaving(false);}
  })();
 },[account,open,owner,saving,storyId,subscription]);

 const story=data?.story;const episodes=data?.episodes??[];
 const first=episodes.length?[...episodes].sort((a,b)=>a.number-b.number)[0]:null;
 const continueEpisode=lastEpisodeId?episodes.find(item=>item.id===lastEpisodeId)??first:first;
 const statusReady=!account||subscription?.owner===owner;
 return <View style={{flex:1,backgroundColor:theme.page}}>
  <ScrollView style={styles.fill} contentContainerStyle={{paddingBottom:24}} alwaysBounceVertical
   refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.icon} colors={[theme.icon]}/>}>
   {busy&&!refreshing&&!data?<ActivityIndicator color={theme.icon} style={{padding:24}}/>:null}
   {error?<View style={{padding:16}}><Text style={styles.muted}>{t.error}</Text><Pressable accessibilityRole="button" style={styles.outline} onPress={refresh}><Text style={styles.bold}>{t.refresh}</Text></Pressable></View>:null}
   {story&&data?<>
    <StoryDetailHero story={story} episodeCount={episodes.length}/>
    <StoryDetailStats story={story}/>
    <StoryDetailInfo story={story}/>
    <View style={{height:8}}/>
    <EpisodeList episodes={episodes} cover={story.cover} onOpen={onOpenEpisode}/>
   </>:null}
  </ScrollView>
  {story&&data?<>
   {subscriptionError?<Text accessibilityRole="alert" style={{color:theme.danger,textAlign:'center',fontSize:12,paddingHorizontal:16}}>{t.error}</Text>:null}
   <StoryDetailBottomBar episode={continueEpisode} onRead={item=>onOpenEpisode?.(item)}
    subscribed={subscription?.owner===owner&&subscription.value}
    onToggleSubscribe={toggleSubscribe} subscribeDisabled={!statusReady} subscribeLoading={saving}/>
  </>:null}
 </View>;
}
