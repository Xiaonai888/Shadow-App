/** Existing author dashboard API data, no new endpoint or polling. */
import React from 'react';
import {ActivityIndicator,Pressable,ScrollView,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {shortCount} from './AuthorStoryCard';
import {periods,overviewKeys,totalKeys,type Period,type Dashboard} from './authorDashboardTypes';

type Props={data:Dashboard|null;loading:boolean;error:boolean;period:Period;onPeriod:(p:Period)=>void;onRefresh:()=>void};
const labels={km:{overview:'សរុប',period:'តាមរយៈពេល',retry:'សាកម្តងទៀត',error:'មិនអាចផ្ទុកស្ថិតិបាន',keys:['រឿង','ភាគ','អ្នកតាមដាន','ប្រកាស','ការមើលរឿង','អំណោយខែនេះ','ការមើលទំព័រ','ការអានរឿង','អន្តរកម្ម','អ្នកតាមថ្មី','មតិ'],periods:['ថ្ងៃនេះ','៧ថ្ងៃ','២៨ថ្ងៃ','៣០ថ្ងៃ']},en:{overview:'Overview',period:'Selected period',retry:'Retry',error:'Unable to load insights',keys:['Stories','Episodes','Followers','Posts','Story views','Monthly gifts','Page views','Story reads','Interactions','New followers','Comments'],periods:['Today','7 days','28 days','30 days']},zh:{overview:'概览',period:'选择时间',retry:'重试',error:'统计加载失败',keys:['作品','章节','粉丝','动态','作品浏览','月度礼物','主页浏览','作品阅读','互动','新粉丝','评论'],periods:['今天','7天','28天','30天']},ja:{overview:'概要',period:'期間',retry:'再試行',error:'データを取得できません',keys:['作品','エピソード','フォロワー','投稿','作品閲覧','月間ギフト','ページ閲覧','作品読了','交流','新規フォロワー','コメント'],periods:['今日','7日','28日','30日']},ko:{overview:'개요',period:'기간',retry:'다시 시도',error:'데이터를 불러올 수 없음',keys:['작품','회차','팔로워','게시물','작품 조회','월간 선물','페이지 조회','작품 읽기','상호작용','새 팔로워','댓글'],periods:['오늘','7일','28일','30일']}};
export function AuthorDashboardInsights({data,loading,error,period,onPeriod,onRefresh}:Props){
 const {language,theme}=useAppState();const t=labels[language];
 const cell=(key:string,value:number,label:string)=><View key={key} style={{width:'48%',borderRadius:12,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,padding:12,gap:6}}><Text numberOfLines={2} style={{fontSize:11,color:theme.secondary}}>{label}</Text><Text style={{fontSize:19,fontWeight:'800',color:theme.text}}>{shortCount(value)}</Text></View>;
 return <View style={{gap:13}}><Text style={{fontSize:16,fontWeight:'800',color:theme.text}}>{t.overview}</Text>
  {loading&&!data?<ActivityIndicator color={theme.icon}/>:null}
  {error?<Text accessibilityRole="alert" style={{color:theme.danger,fontSize:12}}>{t.error}</Text>:null}
  {data?<><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8}}>{overviewKeys.map((key,i)=>cell(key,data.overview[key],t.keys[i]))}</View>
   <Text style={{fontSize:15,color:theme.text,fontWeight:'800',marginTop:4}}>{t.period}</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{periods.map((p,i)=><Pressable key={p} accessibilityRole="button" accessibilityState={{selected:p===period}} onPress={()=>onPeriod(p)} style={{borderRadius:20,paddingHorizontal:15,minHeight:40,justifyContent:'center',backgroundColor:p===period?'#7951f4':theme.surface,borderWidth:1,borderColor:p===period?'#7951f4':theme.border}}><Text style={{color:p===period?'#fff':theme.secondary,fontSize:12}}>{t.periods[i]}</Text></Pressable>)}</ScrollView>
   <Text style={{fontSize:11,color:theme.secondary}}>{data.from} – {data.to}</Text>
   <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8}}>{totalKeys.map((key,i)=>cell(key,data.totals[key],t.keys[i+6]))}</View>
  </>:null}
  <Pressable accessibilityRole="button" disabled={loading} onPress={onRefresh} style={{alignSelf:'center',minHeight:42,justifyContent:'center',paddingHorizontal:16,opacity:loading?0.5:1}}><Text style={{fontSize:12,color:theme.secondary}}>{t.retry}</Text></Pressable>
 </View>;
}
