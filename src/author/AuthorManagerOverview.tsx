/** Web reference: StoryManagerPage.jsx story overview (88x132 cover). */
import React from 'react';
import {Image,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {ManagerStory} from './AuthorStoryManagerScreen';
export function AuthorManagerOverview({story,episodes,published,drafts,updatedLabel,episodeLabel}:{story:ManagerStory;episodes:number;published:number;drafts:number;updatedLabel:string;episodeLabel:string}){
 const {theme}=useAppState();
 const stamp=Date.parse(story.updated);const date=Number.isFinite(stamp)?new Date(stamp).toISOString().slice(0,10):'';
 return <View style={{backgroundColor:theme.surface,paddingHorizontal:13,paddingVertical:16,flexDirection:'row',gap:16,alignItems:'flex-start'}}>
  <View style={{width:88,height:132,borderRadius:10,backgroundColor:theme.soft,overflow:'hidden',justifyContent:'center',alignItems:'center'}}>
   {story.cover?<Image source={{uri:story.cover}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<Text style={{fontSize:25,color:theme.muted}}>▧</Text>}
  </View>
  <View style={{flex:1,paddingTop:3,gap:9}}>
   <Text numberOfLines={2} style={{fontSize:19,lineHeight:30,fontWeight:'600',color:theme.text}}>{story.title}</Text>
   <Text style={{fontSize:12,color:theme.secondary}}>{episodeLabel}: {episodes} · {story.status}</Text>
   <Text style={{fontSize:11,color:theme.muted}}>{story.type} · {published} / {drafts}</Text>
   {date?<Text style={{fontSize:11,color:theme.muted}}>{updatedLabel}: {date}</Text>:null}
  </View>
 </View>;
}
