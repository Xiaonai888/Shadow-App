import React,{useEffect,useState} from 'react';
import {Image,Pressable,Text,View,useWindowDimensions} from 'react-native';
import type {StoryDetail} from './storyTypes';
import {useAppState} from '../core/AppState';

const labels={
 km:{new:'ថ្មី',ongoing:'កំពុងបន្ត',completed:'បានបញ្ចប់',story:'រឿង'},
 en:{new:'New',ongoing:'Ongoing',completed:'Completed',story:'Story'},
 zh:{new:'新作',ongoing:'连载中',completed:'已完结',story:'故事'},
 ja:{new:'新着',ongoing:'連載中',completed:'完結',story:'ストーリー'},
 ko:{new:'신규',ongoing:'연재 중',completed:'완결',story:'스토리'},
};
export function StoryDetailHero({story,episodeCount}:{story:StoryDetail;episodeCount:number}){
 const {theme,language}=useAppState();const {width}=useWindowDimensions();
 const [index,setIndex]=useState(0);const slides=story.slides.length?story.slides:story.cover?[story.cover]:[];
 useEffect(()=>{setIndex(0)},[story.id]);
 useEffect(()=>{if(slides.length<=1)return;const timer=setInterval(()=>setIndex(i=>(i+1)%slides.length),5000);return()=>clearInterval(timer)},[story.id,slides.length]);
 const status=String(story.status).toLowerCase()==='completed'?'completed':episodeCount>=2?'ongoing':'new';
 const t=labels[language];return <View style={{height:Math.min(520,Math.max(200,width*0.5625)),backgroundColor:'#111827',justifyContent:'flex-end'}}>
  {slides.length>0?<Image source={{uri:slides[Math.min(index,slides.length-1)]}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>:null}
  <View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.30)'}}/>
  <View style={{paddingHorizontal:16,paddingBottom:56,gap:8}}>
   <Text style={{color:'#fff',fontSize:22,fontWeight:'700',lineHeight:32}}>{story.title||t.story}</Text>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}>
    <Text style={{fontSize:13,fontWeight:'800',color:'#fff',flex:1}}>{story.genre||t.story} / {t[status]}</Text>
    {slides.length>1?<View style={{flexDirection:'row',gap:5}}>{slides.map((_,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i+1}`} onPress={()=>setIndex(i)} style={{height:6,width:i===index?16:6,borderRadius:5,backgroundColor:i===index?'#fff':'#ffffff88'}}/>)}</View>:null}
   </View>
  </View>
 </View>;
}
