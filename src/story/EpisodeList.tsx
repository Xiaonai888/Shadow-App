import React,{useState} from 'react';
import {View,Text,Image,Pressable,Modal,ScrollView} from 'react-native';
import {useAppState} from '../core/AppState';
import type {EpisodeItem} from './storyTypes';
const labels={km:{episodes:'ភាគ',all:'មើលភាគទាំងអស់',end:'រហូតដល់ភាគ',empty:'មិនទាន់មានភាគ',cover:'គម្រប'},en:{episodes:'Episodes',all:'All episodes',end:'Up to Ep.',empty:'No episodes yet',cover:'Cover'},zh:{episodes:'章节',all:'所有章节',end:'至第',empty:'暂无章节',cover:'封面'},ja:{episodes:'エピソード',all:'すべてのエピソード',end:'Ep. まで',empty:'まだエピソードがありません',cover:'表紙'},ko:{episodes:'에피소드',all:'모든 에피소드',end:'Ep.까지',empty:'아직 에피소드가 없습니다',cover:'표지'}};
export function EpisodeList({episodes,cover,onOpen}:{episodes:EpisodeItem[];cover:string|null;onOpen?:(item:EpisodeItem)=>void}){
 const {language,theme}=useAppState();const [expanded,setExpanded]=useState(false);const w=labels[language];
 const row=(e:EpisodeItem)=><Pressable key={e.id} accessibilityRole="button" disabled={!onOpen} onPress={()=>{setExpanded(false);onOpen?.(e)}} style={{minHeight:100,flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:0.5,borderBottomColor:theme.border}}>
  <View style={{width:104,height:76,borderRadius:12,backgroundColor:theme.soft,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>{e.cover||cover?<Image source={{uri:(e.cover||cover)!}} style={{width:104,height:76}}/>:<Text style={{color:theme.secondary,fontSize:11}}>{w.cover}</Text>}{e.locked?<View style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'#00000055',justifyContent:'center',alignItems:'center'}}><Text style={{color:'#fff',fontSize:17}}>⌑</Text></View>:null}</View>
  <View style={{flex:1,gap:8}}><Text numberOfLines={2} style={{color:theme.text,fontSize:14,fontWeight:'600',lineHeight:20}}>{e.title}</Text><Text style={{color:theme.secondary,fontSize:11.5}}>{e.publishedAt.slice(0,10)}    ♡ 0    ◯ {e.comments}</Text></View>
 </Pressable>;
 return <View style={{backgroundColor:theme.surface,paddingHorizontal:16,paddingTop:16,paddingBottom:18}}>
  <Text style={{fontSize:16,fontWeight:'700',color:theme.text,marginBottom:12}}>{w.episodes}</Text>
  {episodes.length?episodes.slice(0,3).map(row):<Text style={{color:theme.secondary,paddingVertical:24,textAlign:'center'}}>{w.empty}</Text>}
  {episodes.length>0?<Pressable accessibilityRole="button" onPress={()=>setExpanded(true)} style={{minHeight:48,marginTop:12,alignItems:'center',justifyContent:'center',borderTopColor:theme.border,borderTopWidth:0.5}}><Text style={{fontSize:13,fontWeight:'600',color:theme.secondary}}>{w.end} {episodes[episodes.length-1]?.number}  ≡</Text></Pressable>:null}
  <Modal visible={expanded} animationType="slide" transparent onRequestClose={()=>setExpanded(false)}><View style={{flex:1,justifyContent:'flex-end',backgroundColor:'#00000070'}}><View style={{maxHeight:'85%',backgroundColor:theme.surface,borderTopLeftRadius:24,borderTopRightRadius:24,paddingHorizontal:16,paddingTop:16,paddingBottom:28}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={{fontSize:16,fontWeight:'700',color:theme.text}}>{w.all}</Text><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={()=>setExpanded(false)} style={{padding:12}}><Text style={{fontSize:22,color:theme.text}}>×</Text></Pressable></View><ScrollView>{episodes.map(row)}</ScrollView></View></View></Modal>
 </View>;
}
