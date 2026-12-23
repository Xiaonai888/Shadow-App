import React,{useState} from 'react';
import {ScrollView,Pressable,Text,View} from 'react-native';
import type {StoryDetail} from './storyTypes';
import {useAppState} from '../core/AppState';
const labels={
 km:{rank:'លេខ',likes:'ចូលចិត្ត',views:'ការមើល',rating:'ពិន្ទុ',none:'មិនទាន់មានការពិពណ៌នា។'},
 en:{rank:'No.',likes:'Likes',views:'Views',rating:'Rate',none:'No description yet.'},
 zh:{rank:'第',likes:'喜欢',views:'浏览',rating:'评分',none:'暂无简介。'},
 ja:{rank:'第',likes:'いいね',views:'閲覧',rating:'評価',none:'説明はまだありません。'},
 ko:{rank:'',likes:'좋아요',views:'조회',rating:'평점',none:'아직 설명이 없습니다.'},
};
function compact(n:number){return n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1000?`${(n/1000).toFixed(1)}K`:n.toLocaleString()}
export function StoryDetailStats({story}:{story:StoryDetail}){
 const {language,theme}=useAppState();const w=labels[language];return <View style={{marginTop:-16,backgroundColor:theme.surface,borderTopLeftRadius:16,borderTopRightRadius:16,paddingTop:16,paddingBottom:20}}>
  {story.rank>0&&story.rank<=100?<View style={{backgroundColor:'#fff7df',marginHorizontal:16,borderRadius:14,paddingHorizontal:20,height:44,justifyContent:'center'}}><Text style={{color:'#e7a000',fontWeight:'700',fontSize:14}}>★ {w.rank}{story.rank.toLocaleString()}</Text></View>:null}
  <View style={{flexDirection:'row',paddingHorizontal:20,paddingTop:18,justifyContent:'space-around'}}>
  {[[compact(story.likes),w.likes],[compact(story.views),w.views],['—',w.rating]].map(([value,label])=><View key={label} style={{alignItems:'center',flex:1,gap:7}}><Text style={{fontSize:20,fontWeight:'700',color:theme.text}}>{value}</Text><Text style={{fontSize:11,fontWeight:'700',color:theme.secondary}}>{label}</Text></View>)}
  </View>
 </View>;
}
export function StoryDetailInfo({story}:{story:StoryDetail}){
 const {theme,language}=useAppState();const [expanded,setExpanded]=useState(false);const w=labels[language];return <View style={{backgroundColor:theme.surface,paddingHorizontal:16,paddingTop:16,paddingBottom:18,gap:14}}>
  <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{gap:8}}>
   <Text numberOfLines={expanded?undefined:4} style={{fontSize:13.5,lineHeight:27,fontWeight:'500',color:theme.secondary}}>{story.description||w.none}</Text>
   <Text style={{alignSelf:'flex-end',color:theme.text,fontSize:14}}>{expanded?'⌃':'⌄'}</Text>
  </Pressable>
  {story.tags.length>0?<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{story.tags.slice(0,6).map((tag,i)=><View key={`${tag}-${i}`} style={{borderRadius:30,backgroundColor:theme.soft,paddingHorizontal:16,paddingVertical:9}}><Text style={{color:theme.text,fontSize:12}}>{tag}</Text></View>)}</ScrollView>:null}
  {story.author?<Text style={{fontSize:14,fontWeight:'700',color:theme.text}}>{story.author}</Text>:null}
 </View>;
}
