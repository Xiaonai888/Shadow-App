import React from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {Language} from '../ui/theme';

type Summary={todayDiamonds:number;thisMonthUsd:number;totalGifts:number};
const labels:Record<Language,[string,string,string,string]>={
 km:['Diamond','ចំណូល','អំណោយ','ផ្ទុកសង្ខេបមិនបាន · សាកម្តងទៀត'],
 en:['Diamond','Earned','Gift','Unable to load summary · Retry'],
 zh:['Diamond','已赚取','礼物','无法加载概要 · 重试'],
 ja:['Diamond','収益','ギフト','概要を取得できません · 再試行'],
 ko:['Diamond','수익','선물','요약을 불러오지 못했습니다 · 다시 시도'],
};
const number=(value:number)=>Number.isFinite(value)?new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(value):'—';
const dollars=(value:number)=>Number.isFinite(value)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value):'—';
/** The three Web summary cells are intentionally read-only until native history routes exist. */
export function AuthorProfileSummary({summary,loading,error,onRetry}:{summary:Summary|null;loading:boolean;error:boolean;onRetry:()=>void}){
 const {theme,language}=useAppState();const copy=labels[language];
 const values=[summary?number(summary.todayDiamonds):'—',summary?dollars(summary.thisMonthUsd):'—',summary?number(summary.totalGifts):'—'];
 return <View style={{marginTop:16}}>
  <View style={{flexDirection:'row',paddingHorizontal:8,paddingVertical:4}}>
   {values.map((value,index)=><View key={index} style={{flex:1,minWidth:0,alignItems:'center',paddingHorizontal:4,borderRightWidth:index===2?0:1,borderRightColor:theme.border}}>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:15,fontWeight:'800',color:theme.text}}>{value}</Text>
    <Text numberOfLines={1} style={{marginTop:4,fontSize:10.5,color:theme.muted}}>{copy[index]}</Text>
   </View>)}
  </View>
  {loading?<ActivityIndicator size="small" color={theme.icon} style={{marginTop:12}}/>:null}
  {error?<Pressable accessibilityRole="button" onPress={onRetry} style={{minHeight:40,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,color:theme.danger}}>{copy[3]}</Text></Pressable>:null}
 </View>;
}
