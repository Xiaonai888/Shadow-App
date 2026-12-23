import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,Text,Image,ScrollView,RefreshControl,Pressable,ActivityIndicator,useWindowDimensions,AppState} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {usePageRefresh} from '../core/usePageRefresh';
import {cachedStory,loadStory} from './storyApi';
import {EpisodeList} from './EpisodeList';
import type {EpisodeItem} from './storyTypes';
const labels={km:['ចំណាត់ថ្នាក់','ចូលចិត្ត','អ្នកអាន','សាច់រឿង'],en:['Rank','Likes','Views','Description'],zh:['排名','点赞','阅读','简介'],ja:['順位','いいね','閲覧','あらすじ'],ko:['순위','좋아요','조회','소개']};
type Props={storyId:string;onOpenEpisode?:(item:EpisodeItem)=>void};
export function StoryDetailScreen(props:Props){return <Detail key={props.storyId} {...props}/>;}
function Detail({storyId,onOpenEpisode}:Props){
 const {theme,t,styles,language}=useAppState();const {route}=useNavigation();const visible=route.name==='story';const {width}=useWindowDimensions();
 const [data,setData]=useState(()=>cachedStory(storyId));const [error,setError]=useState(false),[busy,setBusy]=useState(false);const mounted=useRef(false),flight=useRef<Promise<void>|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const load=useCallback((force=false)=>{if(flight.current)return flight.current;setBusy(true);setError(false);const job=loadStory(storyId,force).then(v=>{if(mounted.current)setData(v);}).catch(e=>{if(mounted.current){setError(true);if(e instanceof Error&&/^(HTTP_40[134]|INVALID_RESPONSE)$/.test(e.message))setData(null);}}).finally(()=>{flight.current=null;if(mounted.current)setBusy(false);});flight.current=job;return job;},[storyId]);
 const {refreshing,refresh}=usePageRefresh(()=>load(true));
 useEffect(()=>{if(!visible)return;void load();const sub=AppState.addEventListener('change',s=>{if(s==='active')void load();});return()=>sub.remove();},[visible,load]);
 const w=labels[language],story=data?.story,images=story?(story.slides.length?story.slides:story.cover?[story.cover]:[]):[];
 return <ScrollView style={styles.fill} contentContainerStyle={styles.content} alwaysBounceVertical refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.icon} colors={[theme.icon]}/>}>
 {busy&&!refreshing&&!data&&<ActivityIndicator color={theme.icon}/>}
 {error&&<View><Text style={styles.muted}>{t.error}</Text><Pressable style={styles.outline} onPress={refresh}><Text style={styles.bold}>{t.refresh}</Text></Pressable></View>}
 {story&&data&&<><ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>{images.map((uri,i)=><Image key={i} source={{uri}} style={{width:Math.min(width-32,928),aspectRatio:16/9,backgroundColor:theme.soft,borderRadius:8}} resizeMode="cover"/>)}</ScrollView><Text style={styles.heading}>{story.title}</Text><Text style={styles.muted}>{story.genre} · {story.status}</Text><View style={{flexDirection:'row',justifyContent:'space-around'}}>{[story.rank||'—',story.likes,story.views].map((v,i)=><View key={i} style={{alignItems:'center'}}><Text style={styles.bold}>{v}</Text><Text style={styles.muted}>{w[i]}</Text></View>)}</View><Text style={styles.heading}>{w[3]}</Text><Text style={styles.body}>{story.description}</Text><Text style={styles.muted}>{story.tags.join(' · ')}</Text>{!!story.author&&<Text style={styles.bold}>{story.author}</Text>}<EpisodeList episodes={data.episodes} cover={story.cover} onOpen={onOpenEpisode}/></>}
 </ScrollView>;
}
