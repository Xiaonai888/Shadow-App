import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,Text,ScrollView,RefreshControl,Pressable,ActivityIndicator,AppState} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {usePageRefresh} from '../core/usePageRefresh';
import {cachedStory,loadStory} from './storyApi';
import {EpisodeList} from './EpisodeList';
import {StoryDetailHero} from './StoryDetailHero';
import {StoryDetailStats,StoryDetailInfo} from './StoryDetailSections';
import {StoryDetailBottomBar} from './StoryDetailBottomBar';
import type {EpisodeItem} from './storyTypes';
type Props={storyId:string;onOpenEpisode?:(item:EpisodeItem)=>void};
export function StoryDetailScreen(props:Props){return <Detail key={props.storyId} {...props}/>;}
function Detail({storyId,onOpenEpisode}:Props){
 const {theme,t,styles}=useAppState();const {route}=useNavigation();const visible=route.name==='story';
 const [data,setData]=useState(()=>cachedStory(storyId));const [error,setError]=useState(false),[busy,setBusy]=useState(false);const mounted=useRef(false),flight=useRef<Promise<void>|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const load=useCallback((force=false)=>{if(flight.current)return flight.current;setBusy(true);setError(false);const job=loadStory(storyId,force).then(v=>{if(mounted.current)setData(v);}).catch(e=>{if(mounted.current){setError(true);if(e instanceof Error&&/^(HTTP_40[134]|INVALID_RESPONSE)$/.test(e.message))setData(null);}}).finally(()=>{flight.current=null;if(mounted.current)setBusy(false);});flight.current=job;return job;},[storyId]);
 const {refreshing,refresh}=usePageRefresh(()=>load(true));
 useEffect(()=>{if(!visible)return;void load();const sub=AppState.addEventListener('change',s=>{if(s==='active')void load();});return()=>sub.remove();},[visible,load]);
 const story=data?.story;const episodes=data?.episodes??[];
 return <View style={{flex:1,backgroundColor:theme.page}}>
  <ScrollView style={styles.fill} contentContainerStyle={{paddingBottom:24}} alwaysBounceVertical refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.icon} colors={[theme.icon]}/>}>
   {busy&&!refreshing&&!data?<ActivityIndicator color={theme.icon} style={{padding:24}}/>:null}
   {error?<View style={{padding:16}}><Text style={styles.muted}>{t.error}</Text><Pressable style={styles.outline} onPress={refresh}><Text style={styles.bold}>{t.refresh}</Text></Pressable></View>:null}
   {story&&data?<><StoryDetailHero story={story} episodeCount={episodes.length}/><StoryDetailStats story={story}/><StoryDetailInfo story={story}/><View style={{height:8}}/><EpisodeList episodes={episodes} cover={story.cover} onOpen={onOpenEpisode}/></>:null}
  </ScrollView>
  {story&&data?<StoryDetailBottomBar episode={episodes[0]??null} onRead={item=>onOpenEpisode?.(item)}/>:null}
 </View>;
}
