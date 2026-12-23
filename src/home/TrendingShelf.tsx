import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,Image,Pressable,StyleSheet,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {cachedTrending,loadTrending,rotationDay,type TrendingStory} from './trending';
const titles={km:'កំពុងពេញនិយម',en:'Trending Now',zh:'热门趋势',ja:'トレンド',ko:'인기 급상승'};
export function TrendingShelf({revision=0}:{revision?:number}){const {storyLanguage}=useAppState();return <Shelf key={storyLanguage} revision={revision}/>;}
function Shelf({revision}:{revision:number}){
 const {storyLanguage,language,theme,t,styles}=useAppState();const {openStory,route}=useNavigation();
 const [items,setItems]=useState<TrendingStory[]>(()=>cachedTrending(storyLanguage)??[]);
 const [state,setState]=useState<'idle'|'loading'|'ready'|'error'>('idle');const [error,setError]=useState('');const [day,setDay]=useState(rotationDay);
 const flight=useRef<AbortController|null>(null),mounted=useRef(true),lastRevision=useRef(revision);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;flight.current?.abort();flight.current=null;};},[]);
 const refresh=useCallback(async(force=false)=>{if(flight.current)return;const controller=new AbortController();flight.current=controller;const timer=setTimeout(()=>controller.abort(),20000);setState('loading');setError('');
 try{const result=await loadTrending(storyLanguage,controller.signal,force);if(mounted.current&&flight.current===controller){setItems(result);setDay(rotationDay());setState('ready');}}
 catch(e){if(mounted.current&&flight.current===controller){setError(controller.signal.aborted?'TIMEOUT':e instanceof Error&&/^(HTTP_\d+|INVALID_RESPONSE|COOLDOWN)$/.test(e.message)?e.message:'NETWORK_ERROR');setState('error');}}
 finally{clearTimeout(timer);if(flight.current===controller)flight.current=null;}
 },[storyLanguage]);
 useEffect(()=>{if(route.name!=='home')return;const force=lastRevision.current!==revision;lastRevision.current=revision;void refresh(force);},[route.name,revision,refresh]);
 useEffect(()=>{if(route.name!=='home')return;const sub=AppState.addEventListener('change',s=>{if(s==='active'&&!cachedTrending(storyLanguage))void refresh();});return()=>sub.remove();},[route.name,storyLanguage,refresh]);
 return <View style={{gap:10}}><Text style={styles.heading}>{titles[language]}</Text>{state==='loading'&&<ActivityIndicator color={theme.icon}/>}{state==='error'&&<Pressable onPress={()=>void refresh(true)}><Text style={styles.muted}>{error==='COOLDOWN'?t.wait:t.error+' · '+t.refresh}</Text></Pressable>}{state==='ready'&&!items.length&&<Text style={styles.muted}>{t.empty}</Text>}<View style={s.grid}>{day===rotationDay()&&items.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title} onPress={()=>openStory(item.id)} style={s.card}><View style={[s.cover,{backgroundColor:theme.soft}]}>{item.cover&&<Image source={{uri:item.cover}} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={t.cover}/>}</View><Text numberOfLines={2} style={{color:theme.text,fontSize:13,fontWeight:'600'}}>{item.title}</Text><Text numberOfLines={1} style={{color:theme.secondary,fontSize:11}}>{item.genre}</Text></Pressable>)}</View></View>;
}
const s=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',rowGap:16},card:{width:'33.333%',paddingHorizontal:4,gap:5},cover:{width:'100%',aspectRatio:2/3,borderRadius:8,overflow:'hidden'}});
