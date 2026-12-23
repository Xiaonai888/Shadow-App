import React,{useEffect,useState} from 'react';
import {View} from 'react-native';
import {useNavigation} from '../core/Navigation';
import {useAppState} from '../core/AppState';
import {ShadowExclusiveShelf} from './ShadowExclusiveShelf';
import {DailyPicksShelf} from './DailyPicksShelf';
import {TrendingShelf} from './TrendingShelf';
import {UpdateTodayShelf} from './UpdateTodayShelf';
import {EditorWeeklyPicksShelf} from './EditorWeeklyPicksShelf';
import {WeeklyUpdateShelf} from './WeeklyUpdateShelf';
import {NewArrivalsShelf} from './NewArrivalsShelf';
import {RankingShelf} from './RankingShelf';
import {YouMightLikeShelf} from './YouMightLikeShelf';
export function HomeShelves({revision=0}:{revision?:number}){
 const {storyLanguage}=useAppState();
 const {openStory,route}=useNavigation();
 const [stage,setStage]=useState(0);
 useEffect(()=>{if(route.name!=='home'||stage>=4)return;const timer=setTimeout(()=>setStage(n=>Math.min(4,n+1)),1500);return()=>clearTimeout(timer);},[stage,route.name]);
 return <View style={{gap:20}}>
 <TrendingShelf revision={revision}/>
 <View key={storyLanguage} style={{gap:20}}>
 {stage>=1&&<><ShadowExclusiveShelf onOpen={openStory}/><DailyPicksShelf storyType="novel" onOpenStory={openStory}/></>}
 {stage>=2&&<><UpdateTodayShelf onOpen={story=>openStory(story.id)}/><EditorWeeklyPicksShelf onOpen={openStory}/></>}
 {stage>=3&&<><WeeklyUpdateShelf onOpen={story=>openStory(story.id)}/><NewArrivalsShelf storyType="novel" onOpen={openStory}/></>}
 {stage>=4&&<><RankingShelf storyType="novel" onOpen={openStory}/><YouMightLikeShelf storyType="novel" onOpenStory={openStory}/></>}
 </View></View>;
}
