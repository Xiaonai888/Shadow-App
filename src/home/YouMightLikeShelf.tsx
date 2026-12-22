/** Web mobile parity: two-column 2:3 covers; no fake recommendation exposure events. */
import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Image,Pressable,StyleSheet,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {type RecommendationType} from './recommendationCache';
import {cachedYouMightLike,loadYouMightLike,type YouMightLikeStory} from './youMightLike';
const translations={
  km:{title:'រឿងដែលអ្នកអាចចូលចិត្ត',all:'មើលរឿងដែលអ្នកអាចចូលចិត្តទាំងអស់',untitled:'រឿងគ្មានចំណងជើង',recommended:'ណែនាំសម្រាប់អ្នក',error:'មិនអាចទាញរឿងបាន'},
  en:{title:'You Might Like',all:'View all You Might Like',untitled:'Untitled Story',recommended:'Recommended',error:'Unable to load stories'},
  zh:{title:'猜你喜欢',all:'查看全部猜你喜欢',untitled:'无标题故事',recommended:'推荐',error:'无法加载作品'},
  ja:{title:'あなたへのおすすめ',all:'おすすめをすべて見る',untitled:'無題のストーリー',recommended:'おすすめ',error:'作品を読み込めません'},
  ko:{title:'추천 작품',all:'추천 작품 모두 보기',untitled:'제목 없는 스토리',recommended:'추천',error:'작품을 불러올 수 없습니다'},
};
export function YouMightLikeShelf({storyType='',onOpenStory,onViewAll}:{storyType?:RecommendationType;onOpenStory:(id:string,sectionRank:'you_might_like')=>void;onViewAll?:()=>void}){
  const {storyLanguage,language,theme}=useAppState();const key=storyLanguage+':'+storyType;
  const [stories,setStories]=useState<YouMightLikeStory[]>(()=>cachedYouMightLike(storyLanguage,storyType)||[]);
  const [state,setState]=useState<'loading'|'ready'|'error'>(cachedYouMightLike(storyLanguage,storyType)?'ready':'loading');
  useEffect(()=>{let live=true;setStories(cachedYouMightLike(storyLanguage,storyType)||[]);setState(cachedYouMightLike(storyLanguage,storyType)?'ready':'loading');
    loadYouMightLike(storyLanguage,storyType).then(rows=>{if(live){setStories(rows);setState('ready');}}).catch(()=>{if(live)setState('error');});return()=>{live=false;};
  },[key,storyLanguage,storyType]);
  const tr=translations[language];if(state==='ready'&&!stories.length)return null;
  return <View style={styles.section}>
    <View style={styles.header}><View style={styles.headTitle}><Text style={styles.smile}>●</Text><Text style={[styles.title,{color:theme.text}]}>{tr.title}</Text></View>
      {onViewAll&&<Pressable accessibilityRole="button" accessibilityLabel={tr.all} onPress={onViewAll} hitSlop={10}><Text style={[styles.arrow,{color:theme.secondary}]}>›</Text></Pressable>}
    </View>
    {state==='loading'&&!stories.length&&<ActivityIndicator color={theme.icon}/>}
    {state==='error'&&!stories.length&&<Text style={{color:theme.danger,fontSize:12}}>{tr.error}</Text>}
    <View style={styles.grid}>{stories.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title||tr.untitled} onPress={()=>onOpenStory(item.id,'you_might_like')} style={styles.card}>
      <View style={[styles.cover,{backgroundColor:theme.soft}]}>{item.cover&&<Image source={{uri:item.cover}} style={StyleSheet.absoluteFill} resizeMode="cover"/>}</View>
      <Text numberOfLines={1} style={[styles.name,{color:theme.text}]}>{item.title||tr.untitled}</Text>
      <Text numberOfLines={1} style={[styles.genre,{color:theme.muted}]}>{[item.genre,item.firstTag].filter(Boolean).join(' / ')||tr.recommended}</Text>
    </Pressable>)}</View>
  </View>;
}
const styles=StyleSheet.create({section:{paddingHorizontal:16,gap:12},header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},headTitle:{flexDirection:'row',alignItems:'center',gap:8},smile:{fontSize:18,color:'#F59E0B'},title:{fontSize:18,fontWeight:'800'},arrow:{fontSize:28,lineHeight:32},grid:{flexDirection:'row',flexWrap:'wrap',rowGap:20,marginHorizontal:-6},card:{width:'50%',paddingHorizontal:6,gap:6},cover:{width:'100%',aspectRatio:2/3,borderRadius:8,overflow:'hidden'},name:{fontSize:14,fontWeight:'600'},genre:{fontSize:11.5,fontWeight:'400'}});
