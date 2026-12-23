import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {EpisodeItem} from './storyTypes';
const labels={km:['អានឥឡូវនេះ','បន្តអានភាគ','មិនមានភាគ'],en:['Read Now','Continue Ep.','No Episode'],zh:['立即阅读','继续第','暂无章节'],ja:['今すぐ読む','Ep. を続ける','エピソードなし'],ko:['지금 읽기','Ep. 계속 읽기','에피소드 없음']};
export function StoryDetailBottomBar({episode,onRead}:{episode:EpisodeItem|null;onRead:(episode:EpisodeItem)=>void}){
 const {language,isDark,theme}=useAppState();const w=labels[language];return <View style={{backgroundColor:theme.surface,paddingHorizontal:16,paddingTop:12,paddingBottom:12,borderTopWidth:0.5,borderTopColor:theme.border}}>
  <Pressable accessibilityRole="button" disabled={!episode} accessibilityState={{disabled:!episode}} onPress={()=>episode&&onRead(episode)} style={{minHeight:44,backgroundColor:episode?isDark?'#fff':'#111827':'#9ca3af',borderRadius:28,alignItems:'center',justifyContent:'center'}}>
   <Text style={{fontWeight:'800',fontSize:13,color:episode&&isDark?'#111827':'#fff'}}>{!episode?w[2]:episode.number>1?`${w[1]} ${episode.number}`:w[0]}</Text>
  </Pressable>
 </View>;
}
