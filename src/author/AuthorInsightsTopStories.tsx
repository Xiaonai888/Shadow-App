/** Top stories sourced from the same owner-authorized dashboard response (up to five server rows). */
import React from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {shortCount} from './AuthorStoryCard';
import type {DashboardTopStory} from './authorDashboardTypes';

type Props={stories:readonly DashboardTopStory[];heading:string;empty:string;viewsLabel:string;likesLabel:string;viewAllLabel:string};
export function AuthorInsightsTopStories({stories,heading,empty,viewsLabel,likesLabel,viewAllLabel}:Props){
 const {theme}=useAppState();
 const {openAuthorManager,openMinePage}=useNavigation();
 const list=stories.slice(0,3);
 const maxViews=Math.max(1,...stories.map(s=>s.views));
 return <View style={{borderWidth:1,borderColor:theme.border,borderRadius:14,backgroundColor:theme.surface,paddingHorizontal:16,paddingTop:14,paddingBottom:10}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}>
   <Text style={{fontSize:15,fontWeight:'700',color:theme.text,flex:1}}>{heading}</Text>
   <Pressable accessibilityRole="button" accessibilityLabel={viewAllLabel} onPress={()=>openMinePage('write')} style={{minHeight:40,justifyContent:'center',paddingLeft:10}}>
    <Text style={{fontSize:10,fontWeight:'600',color:'#7652E8'}}>{viewAllLabel}</Text>
   </Pressable>
  </View>
  {!list.length?<View style={{paddingVertical:38,alignItems:'center',gap:10}}><Text style={{color:'#B8A8EF',fontSize:24}}>▤</Text><Text style={{color:theme.secondary,fontSize:11}}>{empty}</Text></View>:list.map((s,i)=>{
   const progress=Math.min(100,Math.max(0,(s.views/maxViews)*100));
   return <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={`${s.title}, ${shortCount(s.views)} ${viewsLabel}`} onPress={()=>openAuthorManager(s.id)} style={{flexDirection:'row',gap:12,alignItems:'center',paddingVertical:12,borderBottomWidth:i===list.length-1?0:1,borderBottomColor:theme.border}}>
    {s.cover?<Image source={{uri:s.cover}} resizeMode="cover" style={{height:76,width:56,borderRadius:11}}/>:<View style={{height:76,width:56,borderRadius:11,backgroundColor:'#F1EDFF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:18,color:'#7C4DFF'}}>▤</Text></View>}
    <View style={{flex:1,gap:9}}>
     <Text numberOfLines={1} style={{fontSize:13,fontWeight:'700',color:theme.text}}>{s.title}</Text>
     <Text style={{fontSize:10,color:theme.secondary}}>{shortCount(s.views)} {viewsLabel}  ·  {shortCount(s.likes)} {likesLabel}</Text>
     <View style={{height:6,borderRadius:3,backgroundColor:theme.soft,overflow:'hidden'}}><View style={{height:6,width:`${progress}%`,backgroundColor:'#9B7CFF',borderRadius:3}}/></View>
    </View>
    <Text style={{color:theme.muted,fontSize:18}}>{'›'}</Text>
   </Pressable>;
  })}
 </View>;
}
