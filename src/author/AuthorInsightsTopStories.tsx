/** Read-only top story list sourced from existing /api/stories/my?view=summary cache. */
import React from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {OwnedStory} from './myStoriesApi';
import {shortCount} from './AuthorStoryCard';

type Props={stories:OwnedStory[];heading:string;empty:string;viewsLabel:string;likesLabel:string;allTimeLabel:string};
export function AuthorInsightsTopStories({stories,heading,empty,viewsLabel,likesLabel,allTimeLabel}:Props){
 const {theme}=useAppState();const {openAuthorManager}=useNavigation();
 const published=stories.filter(s=>s.status==='published').sort((a,b)=>b.views-a.views).slice(0,6);
 const maxViews=Math.max(1,...published.map(s=>s.views));
 return <View style={{backgroundColor:theme.surface,borderRadius:14,borderWidth:1,borderColor:theme.border,padding:16,gap:10}}>
  <View><Text style={{fontSize:16,fontWeight:'700',color:theme.text}}>{heading}</Text><Text style={{fontSize:11,color:theme.muted,marginTop:4}}>{allTimeLabel}</Text></View>
  {published.length===0?<Text style={{color:theme.secondary,fontSize:13,paddingVertical:28,textAlign:'center'}}>{empty}</Text>:published.map(s=>{
   const progress=Math.max(0,Math.min(100,Math.round(s.views/maxViews*100)));
   return <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={`${s.title}, ${viewsLabel}: ${s.views}`} onPress={()=>openAuthorManager(s.id)} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:8,borderBottomWidth:1,borderBottomColor:theme.border}}>
    {s.cover?<Image source={{uri:s.cover}} style={{width:56,height:76,borderRadius:10}} resizeMode="cover"/>:<View style={{width:56,height:76,borderRadius:10,backgroundColor:theme.soft,justifyContent:'center',alignItems:'center'}}><Text style={{color:'#7C4DFF',fontSize:21}}>▤</Text></View>}
    <View style={{flex:1,gap:8}}><Text numberOfLines={1} style={{color:theme.text,fontSize:13,fontWeight:'700'}}>{s.title}</Text>
     <Text style={{color:theme.secondary,fontSize:10}}>{shortCount(s.views)} {viewsLabel}  ·  {shortCount(s.likes)} {likesLabel}</Text>
     <View style={{height:6,backgroundColor:theme.soft,borderRadius:3,overflow:'hidden'}}><View style={{width:`${progress}%`,height:6,backgroundColor:'#9B7CFF',borderRadius:3}}/></View>
    </View><Text style={{fontSize:18,color:theme.muted}}>{'›'}</Text>
   </Pressable>;
  })}
 </View>;
}
