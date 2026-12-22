/** Web mobile parity: two columns, 1.42:1 image, yellow genre pill, likes heat. */
import React,{useEffect,useState} from 'react';
import {ActivityIndicator,Image,Pressable,StyleSheet,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {type RecommendationType} from './recommendationCache';
import {cachedDailyPicks,loadDailyPicks,type DailyPick} from './dailyPicks';
const labels={
  km:{title:'រឿងណែនាំប្រចាំថ្ងៃ',all:'មើលរឿងណែនាំប្រចាំថ្ងៃទាំងអស់',untitled:'រឿងគ្មានចំណងជើង'},
  en:{title:'Daily Picks',all:'View all Daily Picks',untitled:'Untitled Story'},
  zh:{title:'每日精选',all:'查看全部每日精选',untitled:'无标题故事'},
  ja:{title:'デイリーピック',all:'デイリーピックをすべて見る',untitled:'無題のストーリー'},
  ko:{title:'오늘의 추천',all:'오늘의 추천 모두 보기',untitled:'제목 없는 스토리'},
};
export function DailyPicksShelf({storyType='',onOpenStory,onViewAll}:{storyType?:RecommendationType;onOpenStory:(id:string,sectionRank:'daily_picks')=>void;onViewAll?:()=>void}){
  const {storyLanguage,language,theme}=useAppState();const key=storyLanguage+':'+storyType;
  const [stories,setStories]=useState<DailyPick[]>(()=>cachedDailyPicks(storyLanguage,storyType)||[]);
  const [state,setState]=useState<'loading'|'ready'|'error'>(cachedDailyPicks(storyLanguage,storyType)?'ready':'loading');
  useEffect(()=>{let live=true;setStories(cachedDailyPicks(storyLanguage,storyType)||[]);setState(cachedDailyPicks(storyLanguage,storyType)?'ready':'loading');
    loadDailyPicks(storyLanguage,storyType).then(rows=>{if(live){setStories(rows);setState('ready');}}).catch(()=>{if(live)setState('error');});
    return()=>{live=false;};
  },[key,storyLanguage,storyType]);
  const tr=labels[language];if(state==='ready'&&!stories.length)return null;
  return <View style={styles.section}>
    <View style={styles.header}><View style={styles.headTitle}><Text style={styles.bookIcon}>▣</Text><Text style={[styles.title,{color:theme.text}]}>{tr.title}</Text></View>
      {onViewAll&&<Pressable accessibilityRole="button" accessibilityLabel={tr.all} onPress={onViewAll} hitSlop={10}><Text style={[styles.arrow,{color:theme.secondary}]}>›</Text></Pressable>}
    </View>
    {state==='loading'&&!stories.length&&<ActivityIndicator color={theme.icon}/>}
    {state==='error'&&!stories.length&&<Text style={{color:theme.danger,fontSize:12}}>{language==='km'?'មិនអាចទាញរឿងបាន':language==='zh'?'无法加载作品':language==='ja'?'作品を読み込めません':language==='ko'?'작품을 불러올 수 없습니다':'Unable to load stories'}</Text>}
    <View style={styles.grid}>{stories.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title||tr.untitled} onPress={()=>onOpenStory(item.id,'daily_picks')} style={styles.card}>
      <View style={[styles.cover,{backgroundColor:theme.soft}]}>{item.image&&<Image source={{uri:item.image}} style={StyleSheet.absoluteFill} resizeMode="cover"/>}</View>
      <Text numberOfLines={1} style={[styles.name,{color:theme.text}]}>{item.title||tr.untitled}</Text>
      <View style={styles.meta}>{!!item.genre&&<Text numberOfLines={1} style={styles.genre}>{item.genre}</Text>}<Text style={[styles.heat,{color:theme.secondary}]}>🔥 {item.heat}</Text></View>
    </Pressable>)}</View>
  </View>;
}
const styles=StyleSheet.create({section:{paddingHorizontal:12,paddingBottom:8,gap:12},header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},headTitle:{flexDirection:'row',alignItems:'center',gap:8},bookIcon:{fontSize:19,color:'#3B82F6'},title:{fontSize:18,fontWeight:'800'},arrow:{fontSize:28,lineHeight:32},grid:{flexDirection:'row',flexWrap:'wrap',rowGap:16,marginHorizontal:-4},card:{width:'50%',paddingHorizontal:4,gap:5},cover:{width:'100%',aspectRatio:1.42,borderRadius:8,overflow:'hidden'},name:{fontSize:14,fontWeight:'600'},meta:{flexDirection:'row',alignItems:'center',gap:8,minHeight:22},genre:{fontSize:10,color:'#9A6700',backgroundColor:'#FFF4BF',paddingHorizontal:8,paddingVertical:5,borderRadius:4,maxWidth:'65%'},heat:{fontSize:12,fontWeight:'500'}});
