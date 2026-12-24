// Native adaptation of Web AuthorStoriesPage StoryCover/StatusBadge and Dashboard StoryCoverButton.
import React from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {OwnedStory} from './myStoriesApi';

const statusLabel={
  km:{published:'បានផ្សាយ',draft:'ព្រាង',scheduled:'បានកំណត់ពេល',reviewing:'កំពុងពិនិត្យ'},
  en:{published:'Published',draft:'Draft',scheduled:'Scheduled',reviewing:'Reviewing'},
  zh:{published:'已发布',draft:'草稿',scheduled:'已计划',reviewing:'审核中'},
  ja:{published:'公開済み',draft:'下書き',scheduled:'予約済み',reviewing:'審査中'},
  ko:{published:'게시됨',draft:'초안',scheduled:'예약됨',reviewing:'검토 중'},
};
export function shortCount(value:number){return value>=1000000?`${(value/1000000).toFixed(1)}M`:value>=1000?`${(value/1000).toFixed(1)}K`:value.toLocaleString();}
export function AuthorStoryCover({story,width,height}:{story:OwnedStory;width:number;height:number}){
  const {theme}=useAppState();
  return <View style={{width,height,borderRadius:10,overflow:'hidden',backgroundColor:'#eee8ff',alignItems:'center',justifyContent:'center'}}>
    {story.cover?<Image source={{uri:story.cover}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:
      <Text numberOfLines={3} style={{fontSize:12,textAlign:'center',padding:8,fontWeight:'800',color:'#7651e9'}}>{story.title||'Book'}</Text>}
  </View>;
}
export function AuthorStoryCard({story,width,onOpen}:{story:OwnedStory;width:number;onOpen?:(item:OwnedStory)=>void}){
  const {theme,language}=useAppState();
  const canRead=story.status==='published'&&!!onOpen;
  const color=story.status==='published'?'#7951f4':story.status==='scheduled'?'#6f687c':theme.soft;
  const foreground=story.status==='published'||story.status==='scheduled'?'#fff':theme.secondary;
  return <Pressable accessibilityRole={canRead?'button':undefined} accessibilityState={canRead?undefined:{disabled:true}} disabled={!canRead} onPress={()=>onOpen?.(story)} style={{width,borderRadius:14,borderColor:theme.border,borderWidth:1,backgroundColor:theme.surface,overflow:'hidden',marginBottom:12}}>
    <View style={{width:'100%',aspectRatio:3/4,backgroundColor:theme.soft}}>
      {story.cover?<Image source={{uri:story.cover}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<View style={{flex:1,justifyContent:'center',padding:12}}><Text numberOfLines={4} style={{color:'#7651e9',fontWeight:'800',textAlign:'center'}}>{story.title}</Text></View>}
      <View style={{position:'absolute',top:10,left:10,borderRadius:8,paddingHorizontal:9,paddingVertical:5,backgroundColor:color}}><Text style={{color:foreground,fontSize:10,fontWeight:'800'}}>{statusLabel[language][story.status as keyof typeof statusLabel['en']]||story.status}</Text></View>
    </View>
    <View style={{padding:12,gap:8}}>
      <Text numberOfLines={1} style={{color:theme.text,fontSize:14,fontWeight:'800'}}>{story.title}</Text>
      <Text style={{color:theme.secondary,fontSize:11,fontWeight:'600'}}>◉ {shortCount(story.views)}  ·  Ep {story.episodes}</Text>
    </View>
  </Pressable>;
}
