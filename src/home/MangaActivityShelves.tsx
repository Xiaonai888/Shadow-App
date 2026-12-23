import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {StoryGrid} from './StoryGrid';
import {loadMangaActivity,type ActivityKind} from './mangaActivity';
import type {Novel} from './catalogue';
const titles={km:['កំពុងពេញនិយម','អាប់ដេតថ្ងៃនេះ'],en:['Trending Now','Update Today'],zh:['热门趋势','今日更新'],ja:['トレンド','今日の更新'],ko:['인기 급상승','오늘 업데이트']};
export function MangaActivityShelves({active,kind}:{active:boolean;kind:ActivityKind}){
 const {storyLanguage,language,theme,t,styles}=useAppState();const {openStory}=useNavigation();
 const [items,setItems]=useState<Novel[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{if(!active)return;let live=true;setLoading(true);setError(false);loadMangaActivity(storyLanguage,kind).then(rows=>{if(live)setItems(rows)}).catch(()=>{if(live)setError(true)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[active,storyLanguage,kind,retry]);
 return <View style={{gap:10}}><Text style={styles.heading}>{titles[language][kind==='trending'?0:1]}</Text>{loading&&!items.length&&<ActivityIndicator color={theme.icon}/>}{error&&<Pressable onPress={()=>setRetry(v=>v+1)}><Text style={styles.muted}>{t.error} · {t.refresh}</Text></Pressable>}{!loading&&!error&&!items.length&&<Text style={styles.muted}>{t.empty}</Text>}<StoryGrid items={items} theme={theme} labels={t} onSelect={item=>openStory(item.id)}/></View>;
}
