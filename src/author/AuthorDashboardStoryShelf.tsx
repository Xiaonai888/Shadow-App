/** Read-only shelf; manager and public-story navigation reuse existing app routes. */
import React from 'react';
import {Pressable,ScrollView,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {AuthorStoryCover,shortCount} from './AuthorStoryCard';
import type {OwnedStory} from './myStoriesApi';

type Labels={heading:string;empty:string;views:string;likes:string;comments:string;episodes:string;manage:string;read:string;readOnly:string};
export function AuthorDashboardStoryShelf({stories,selected,onSelect,labels}:{stories:OwnedStory[];selected:OwnedStory|null;onSelect:(id:string)=>void;labels:Labels}){
 const {theme}=useAppState();const {openAuthorManager,openStory}=useNavigation();
 return <View style={{gap:14}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{fontSize:18,fontWeight:'900',color:theme.text}}>{labels.heading}</Text><Text style={{fontSize:11,color:theme.muted}}>{stories.length}</Text></View>
  {stories.length===0?<View style={{padding:28,alignItems:'center',borderRadius:12,backgroundColor:theme.surface}}><Text style={{color:theme.muted,fontSize:13}}>{labels.empty}</Text></View>:<>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:3,paddingVertical:5}}>{stories.map(story=><Pressable key={story.id} accessibilityRole="button" accessibilityState={{selected:selected?.id===story.id}} onPress={()=>onSelect(story.id)} style={{width:104,marginRight:10,alignItems:'center'}}><View style={{borderRadius:12,borderWidth:selected?.id===story.id?2:0,borderColor:'#8050e8',padding:selected?.id===story.id?2:0}}><AuthorStoryCover story={story} width={96} height={128}/></View><Text numberOfLines={1} style={{fontSize:9.5,color:theme.muted,marginTop:6}}>{story.episodes>0?`Ep ${story.episodes}`:story.type}</Text><View style={{height:6,width:selected?.id===story.id?20:6,borderRadius:4,backgroundColor:selected?.id===story.id?'#7c4dea':'#d7cbed',marginTop:8}}/></Pressable>)}</ScrollView>
   {selected?<View style={{borderRadius:12,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,padding:16,gap:14}}>
    <Text numberOfLines={2} style={{fontSize:19,fontWeight:'900',color:theme.text}}>{selected.title}</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{[selected.type==='chat_story'?'Chat Story':selected.type==='manga'?'Manga':'Novel',selected.genre,selected.status].filter(Boolean).map((t,i)=><View key={i} style={{backgroundColor:theme.soft,borderRadius:18,paddingHorizontal:10,paddingVertical:5}}><Text style={{fontSize:10,fontWeight:'700',color:theme.secondary}}>{t}</Text></View>)}</View>
    <View style={{flexDirection:'row',justifyContent:'space-around'}}>{[[selected.views,labels.views],[selected.likes,labels.likes],[selected.comments,labels.comments],[selected.episodes,labels.episodes]].map(([n,l],i)=><View key={i} style={{flex:1,alignItems:'center',gap:3}}><Text style={{fontSize:12,color:theme.text,fontWeight:'800'}}>{shortCount(Number(n))}</Text><Text numberOfLines={1} style={{fontSize:9,color:theme.muted}}>{l}</Text></View>)}</View>
    <View style={{flexDirection:'row',gap:9}}><Pressable accessibilityRole="button" onPress={()=>openAuthorManager(selected.id)} style={{flex:1,backgroundColor:'#7444df',minHeight:44,alignItems:'center',justifyContent:'center',borderRadius:12}}><Text style={{fontSize:12,fontWeight:'800',color:'#fff'}}>{labels.manage}</Text></Pressable>{selected.status==='published'?<Pressable accessibilityRole="button" onPress={()=>openStory(selected.id)} style={{flex:1,minHeight:44,borderRadius:12,borderWidth:1,borderColor:theme.border,justifyContent:'center',alignItems:'center'}}><Text style={{fontSize:12,fontWeight:'800',color:theme.text}}>{labels.read}</Text></Pressable>:null}</View>
    <Text style={{fontSize:10,color:theme.muted,textAlign:'center'}}>{labels.readOnly}</Text>
   </View>:null}
  </>}
 </View>;
}
