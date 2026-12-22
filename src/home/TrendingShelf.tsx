import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,Pressable,StyleSheet,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {cachedTrending,loadTrending,rotationDay,type TrendingStory} from './trending';
const titles={km:'កំពុងពេញនិយម',en:'Trending Now',zh:'热门趋势',ja:'トレンド',ko:'인기 급상승'};
export function TrendingShelf(){const {storyLanguage}=useAppState();return <Shelf key={storyLanguage}/>;}
function Shelf(){
  const {storyLanguage,language,theme,t,styles}=useAppState();const {openAuthor}=useNavigation();
  const [items,setItems]=useState<TrendingStory[]>(()=>cachedTrending(storyLanguage)??[]);
  const [state,setState]=useState<'idle'|'loading'|'ready'|'error'>(()=>cachedTrending(storyLanguage)?'ready':'idle');
  const [error,setError]=useState('');const [day,setDay]=useState(rotationDay);const flight=useRef<AbortController|null>(null);const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;flight.current?.abort();};},[]);
  async function refresh(){if(flight.current)return;const controller=new AbortController();flight.current=controller;const timer=setTimeout(()=>controller.abort(),20_000);setState('loading');setError('');if(day!==rotationDay())setItems([]);
    try{const result=await loadTrending(storyLanguage,controller.signal);if(mounted.current){setItems(result);setDay(rotationDay());setState('ready');}}
    catch(e){if(mounted.current){const code=controller.signal.aborted?'TIMEOUT':e instanceof Error&&/^(HTTP_\d+|INVALID_RESPONSE|COOLDOWN)$/.test(e.message)?e.message:'NETWORK_ERROR';setError(code);setState('error');}}
    finally{clearTimeout(timer);if(flight.current===controller)flight.current=null;}
  }
  return <View style={{gap:10}}><Text style={styles.heading}>{titles[language]}</Text>
    <Pressable accessibilityRole="button" disabled={state==='loading'} accessibilityState={{disabled:state==='loading'}} onPress={refresh} style={[styles.button,state==='loading'&&styles.dim]}><Text style={styles.buttonText}>{state==='loading'?t.loading:t.refresh}</Text></Pressable>
    {state==='loading'&&<ActivityIndicator color={theme.icon}/>}
    {state==='error'&&<Text accessibilityLiveRegion="polite" style={[styles.muted,{color:theme.danger}]}>{error==='COOLDOWN'?t.wait:t.error+' '+error}</Text>}
    {state==='ready'&&!items.length&&<Text style={styles.muted}>{t.empty}</Text>}
    <View style={s.grid}>{day===rotationDay()&&items.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title+' · '+t.authorOpen} onPress={()=>openAuthor(item)} style={s.card}>
      <View style={[s.cover,{backgroundColor:theme.soft}]}>{item.cover&&<Image source={{uri:item.cover}} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={t.cover}/>}</View>
      <Text numberOfLines={2} style={{color:theme.text,fontSize:13,fontWeight:'600'}}>{item.title}</Text><Text numberOfLines={1} style={{color:theme.secondary,fontSize:11}}>{item.genre}</Text>
    </Pressable>)}</View>
  </View>;
}
const s=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',rowGap:16},card:{width:'33.333%',paddingHorizontal:4,gap:5},cover:{width:'100%',aspectRatio:2/3,borderRadius:8,overflow:'hidden'}});
