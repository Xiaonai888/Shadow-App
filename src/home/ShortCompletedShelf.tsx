import React,{useEffect,useState} from 'react';
import {Text,View,Pressable,ActivityIndicator} from 'react-native';
import {useAppState} from '../core/AppState';
import {StoryGrid} from './StoryGrid';
import {loadShortCompleted} from './shortCompleted';
import type {Novel} from './catalogue';
export function ShortCompletedShelf({active,onOpen}:{active:boolean;onOpen:(id:string)=>void}){const {storyLanguage}=useAppState();return <Shelf key={storyLanguage} active={active} onOpen={onOpen}/>;}
function Shelf({active,onOpen}:{active:boolean;onOpen:(id:string)=>void}){const {storyLanguage,language,theme,t,styles}=useAppState();const [items,setItems]=useState<Novel[]>([]);const [loading,setLoading]=useState(false);const [error,setError]=useState(false);const [retry,setRetry]=useState(0);useEffect(()=>{if(!active)return;let live=true;setLoading(true);setError(false);loadShortCompleted(storyLanguage).then(v=>{if(live){const start=v.length?Math.floor(Date.now()/86400000)%v.length:0;setItems([...v.slice(start),...v.slice(0,start)].slice(0,6));}},()=>{if(live)setError(true)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[active,storyLanguage,retry]);return <View style={{gap:10}}><Text style={styles.heading}>{ {km:'រឿងខ្លី និងចប់',en:'Short & Completed',zh:'短篇与完结',ja:'短編・完結',ko:'단편 및 완결'}[language]}</Text>{loading&&!items.length?<ActivityIndicator color={theme.icon}/>:error?<Pressable onPress={()=>setRetry(x=>x+1)}><Text style={styles.muted}>{t.refresh}</Text></Pressable>:<StoryGrid items={items} theme={theme} labels={t} onSelect={v=>onOpen(v.id)}/>}</View>}
