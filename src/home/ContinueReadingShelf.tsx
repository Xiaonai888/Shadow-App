// Web src/components/ContinueReadingSection.jsx; staged until real auth and reader navigation exist.
import React from 'react';
import {Image,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {useAppState} from '../core/AppState';
import {useReadingProgress} from '../reading/useReadingProgress';
import type {ReaderSession,ProgressStoryType,ReadingProgress} from '../reading/progressTypes';
const labels={km:['បន្តការអាន','អានជំពូក','រឿងគ្មានចំណងជើង'],en:['Continue Reading','Read Ch.','Untitled Story'],zh:['继续阅读','阅读第','未命名故事'],ja:['続きを読む','','無題のストーリー'],ko:['계속 읽기','','제목 없는 작품']};
export function ContinueReadingShelf({session,storyType='',enabled=false,refreshRevision=0,onOpenEpisode}:{session:ReaderSession|null;storyType?:ProgressStoryType;enabled?:boolean;refreshRevision?:number;onOpenEpisode:(item:ReadingProgress)=>void}){
 const {language,theme}=useAppState();const {width}=useWindowDimensions();const {items,status}=useReadingProgress(session,storyType,enabled,refreshRevision);
 if(status!=='ready'||!items.length)return null;
 const [title,prefix,untitled]=labels[language];
 return <View style={{gap:16,paddingBottom:8}}><Text style={{fontSize:18,fontWeight:'800',color:theme.text}}><Text style={{color:'#ff7a00'}}>▤ </Text>{title}</Text>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12,paddingBottom:4}}>
 {items.map(item=>{const count=item.current+' / '+item.total;const chapter=language==='ja'?count+' 話を読む':language==='ko'?count+'화 읽기':language==='zh'?prefix+' '+count+' 章':prefix+' '+count;
 return <Pressable key={item.storyId+'-'+item.episodeId} accessibilityRole="button" accessibilityLabel={(item.title||untitled)+' '+chapter} onPress={()=>onOpenEpisode(item)} style={{width:width>=768?150:112}}>
 <View style={{aspectRatio:1.28,borderRadius:8,overflow:'hidden',backgroundColor:theme.soft}}>{item.image&&<Image source={{uri:item.image}} style={StyleSheet.absoluteFill} resizeMode="cover"/>}</View>
 <Text numberOfLines={1} style={{marginTop:8,fontSize:11,fontWeight:'500',color:theme.secondary}}>{chapter}</Text>
 <Text numberOfLines={2} style={{marginTop:2,fontSize:13,lineHeight:18,fontWeight:'600',color:theme.text}}>{item.title||untitled}</Text>
 </Pressable>;})}</ScrollView></View>;
}
