import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View,useWindowDimensions} from 'react-native';
import {useAppState} from '../core/AppState';
import type {Novel} from './catalogue';
import {cachedWeekly,loadWeekly,type WeeklyStory} from './weeklyUpdate';
const titles={km:'អាប់ដេតប្រចាំសប្ដាហ៍',en:'Weekly Update',zh:'每周更新',ja:'週間更新',ko:'주간 업데이트'};

export function WeeklyUpdateShelf({onOpen}:{onOpen:(story:Novel)=>void}){const {storyLanguage}=useAppState();return <Shelf key={storyLanguage} onOpen={onOpen}/>;}
function Shelf({onOpen}:{onOpen:(story:Novel)=>void}){const {storyLanguage,language,theme,t,styles}=useAppState();const {width}=useWindowDimensions();const [items,setItems]=useState<WeeklyStory[]>(()=>cachedWeekly(storyLanguage)??[]);const [loading,setLoading]=useState(false);const [error,setError]=useState(false);const [loaded,setLoaded]=useState(()=>cachedWeekly(storyLanguage)!==null);const alive=useRef(true);const busy=useRef(false);
useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
async function refresh(){if(busy.current)return;busy.current=true;setLoading(true);setError(false);try{const result=await loadWeekly(storyLanguage);if(alive.current){setItems(result);setLoaded(true);}}catch{if(alive.current)setError(true);}finally{busy.current=false;if(alive.current)setLoading(false);}}
return <View style={{gap:10}}><Text style={styles.heading}>{titles[language]}</Text><Pressable accessibilityRole="button" disabled={loading} onPress={refresh} style={styles.button}><Text style={styles.buttonText}>{loading?t.loading:t.refresh}</Text></Pressable>{loading&&<ActivityIndicator color={theme.icon}/>}{error&&<Text style={styles.muted}>{t.error}</Text>}{loaded&&!items.length&&<Text style={styles.muted}>{t.empty}</Text>}
<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12}}>{items.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title} onPress={()=>onOpen(item)} style={{width:Math.min(220,Math.max(100,(width-56)/2.5)),paddingHorizontal:0,gap:6}}><View style={{aspectRatio:16/9,backgroundColor:theme.soft,borderRadius:8,overflow:'hidden'}}>{item.cover&&<Image source={{uri:item.cover}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>}{item.updateCount>=2&&<Text style={{position:'absolute',bottom:4,right:4,color:'#ff3b30',backgroundColor:'#fff',fontWeight:'800'}}>{item.updateCount>=10?'9+':'+'+item.updateCount}</Text>}</View><Text numberOfLines={2} style={{color:theme.text,fontSize:14,fontWeight:'600'}}>{item.title}</Text></Pressable>)}</ScrollView></View>;
}
