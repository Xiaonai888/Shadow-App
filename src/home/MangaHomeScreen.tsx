import type {BarScrollHandler} from '../ui/useAutoHideBars';
import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,Text,RefreshControl,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {HomeSlideBanner} from './HomeSlideBanner';
import {StoryGrid} from './StoryGrid';
import {cachedManga,loadManga} from './mangaCatalogue';
import {DailyPicksShelf} from './DailyPicksShelf';
import {NewArrivalsShelf} from './NewArrivalsShelf';
import {RankingShelf} from './RankingShelf';
import {MangaActivityShelves} from './MangaActivityShelves';
import type {Novel} from './catalogue';
export function MangaHomeScreen({active,onScroll}:{active:boolean;onScroll?:BarScrollHandler}){
 const {storyLanguage}=useAppState();return <MangaContent key={storyLanguage} active={active} onScroll={onScroll}/> ;
}
function MangaContent({active,onScroll}:{active:boolean;onScroll?:BarScrollHandler}){
 const {storyLanguage,theme,styles,t}=useAppState();const {openStory}=useNavigation();
 const [stage,setStage]=useState(0);
 useEffect(()=>{if(!active)return;const timers=[1,2,3,4].map(n=>setTimeout(()=>setStage(v=>Math.max(v,n)),n*1800));return()=>timers.forEach(clearTimeout)},[active]);
 const [items,setItems]=useState<Novel[]>(()=>cachedManga(storyLanguage)??[]);const [loading,setLoading]=useState(false);const [error,setError]=useState(false);const [revision,setRevision]=useState(0);
 useEffect(()=>{if(!active)return;const c=new AbortController();let alive=true;const timer=setTimeout(()=>{c.abort();if(alive){setLoading(false);setError(true)}},20000);setLoading(true);setError(false);loadManga(storyLanguage,c.signal).then(v=>{if(alive&&!c.signal.aborted)setItems(v)}).catch(()=>{if(alive)setError(true)}).finally(()=>{clearTimeout(timer);if(alive)setLoading(false)});return()=>{alive=false;c.abort();clearTimeout(timer)}},[active,storyLanguage,revision]);
 return <ScrollView onScroll={active?onScroll:undefined} scrollEventThrottle={16} style={styles.fill} contentContainerStyle={[styles.content,{paddingTop:48,paddingBottom:80}]} refreshControl={<RefreshControl refreshing={loading} onRefresh={()=>{if(!loading)setRevision(v=>v+1)}}/>}>
 <HomeSlideBanner section="manga_top_slider" active={active} onOpen={openStory}/>{stage>=1&&<DailyPicksShelf storyType="manga" onOpenStory={openStory}/>} {stage>=2&&<MangaActivityShelves active={active} kind="trending"/>}{stage>=3&&<MangaActivityShelves active={active} kind="today"/>}{stage>=4&&<View style={{gap:20}}><NewArrivalsShelf storyType="manga" onOpen={openStory}/><RankingShelf storyType="manga" onOpen={openStory}/></View>}<Text style={styles.heading}>{t.manga}</Text>{loading&&!items.length?<ActivityIndicator color={theme.icon}/>:null}{error?<Pressable onPress={()=>setRevision(v=>v+1)}><Text style={styles.muted}>{t.error} · {t.refresh}</Text></Pressable>:!loading&&!items.length?<Text style={styles.muted}>{t.empty}</Text>:null}<StoryGrid items={items} theme={theme} labels={t} onSelect={item=>openStory(item.id)}/></ScrollView>;
}
