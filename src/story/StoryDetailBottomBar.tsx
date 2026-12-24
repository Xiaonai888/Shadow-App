import React from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {EpisodeItem} from './storyTypes';
const labels={
 km:{read:'អានឥឡូវនេះ',continue:'បន្តអានភាគ',none:'មិនមានភាគ',subscribe:'ជាវតាម'},
 en:{read:'Read Now',continue:'Continue Ep.',none:'No Episode',subscribe:'Subscribe'},
 zh:{read:'立即阅读',continue:'继续第',none:'暂无章节',subscribe:'订阅'},
 ja:{read:'今すぐ読む',continue:'Ep. を続ける',none:'エピソードなし',subscribe:'購読'},
 ko:{read:'지금 읽기',continue:'Ep. 계속 읽기',none:'에피소드 없음',subscribe:'구독'},
};
/** StoryBottomBar.jsx mobile layout: 44px subscribe + full-width read action. */
export function StoryDetailBottomBar({episode,onRead,subscribed=false,onToggleSubscribe,subscribeDisabled=false,subscribeLoading=false}:{
 episode:EpisodeItem|null;onRead:(episode:EpisodeItem)=>void;
 subscribed?:boolean;onToggleSubscribe?:()=>void;subscribeDisabled?:boolean;subscribeLoading?:boolean;
}){
 const {language,isDark,theme}=useAppState();const w=labels[language];
 const title=!episode?w.none:episode.number>1?(language==='zh'?`${w.continue}${episode.number}章`:language==='ja'?`Ep. ${episode.number} を続ける`:language==='ko'?`Ep. ${episode.number} 계속 읽기`:`${w.continue} ${episode.number}`):w.read;
 return <View style={{backgroundColor:theme.surface,paddingHorizontal:16,paddingTop:12,paddingBottom:14}}>
  <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
   <Pressable accessibilityRole="button" accessibilityLabel={w.subscribe} accessibilityState={{disabled:subscribeDisabled||subscribeLoading,selected:subscribed}}
    disabled={subscribeDisabled||subscribeLoading||!onToggleSubscribe} onPress={onToggleSubscribe}
    style={{width:44,height:44,borderRadius:22,borderWidth:1,borderColor:theme.border,alignItems:'center',justifyContent:'center',backgroundColor:subscribed?(isDark?'#39272b':'#fff1f1'):theme.soft,opacity:subscribeDisabled?0.5:1}}>
    {subscribeLoading?<ActivityIndicator size="small" color={theme.text}/>:<Text style={{fontSize:22,color:subscribed?'#e5484d':theme.text}}>{subscribed?'♥':'♡'}</Text>}
   </Pressable>
   <Pressable accessibilityRole="button" disabled={!episode} accessibilityState={{disabled:!episode}} onPress={()=>episode&&onRead(episode)}
    style={{flex:1,height:44,backgroundColor:episode?(isDark?'#fff':'#111827'):'#9ca3af',borderRadius:28,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8}}>
    <Text style={{fontSize:15,color:episode&&isDark?'#111827':'#fff'}}>▣</Text>
    <Text style={{fontWeight:'800',fontSize:13,color:episode&&isDark?'#111827':'#fff'}}>{title}</Text>
   </Pressable>
  </View>
 </View>;
}
