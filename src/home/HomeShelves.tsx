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
import {HomeEditorialShelf} from './HomeEditorialShelves';
import {PromotionShelves} from './PromotionShelves';
import {ShortCompletedShelf} from './ShortCompletedShelf';
export function HomeShelves({active=true}:{active?:boolean}){
 const {storyLanguage}=useAppState();const {openStory}=useNavigation();const [progress,setProgress]=useState({language:storyLanguage,stage:0});const stage=progress.language===storyLanguage?progress.stage:0;
 useEffect(()=>{if(!active)return;const timers=[1,2,3].map(n=>setTimeout(()=>setProgress(v=>({language:storyLanguage,stage:v.language===storyLanguage?Math.max(v.stage,n):n})),n*1800));return()=>timers.forEach(clearTimeout)},[active,storyLanguage]);
 return <View style={{gap:20}}><HomeEditorialShelf kind="spotlight" active={active} onOpen={openStory}/>{stage>=1&&<View key={'first:'+storyLanguage} style={{gap:20}}><ShadowExclusiveShelf onOpen={openStory}/><PromotionShelves active={active} onOpen={openStory}/><DailyPicksShelf storyType="novel" onOpenStory={openStory}/><TrendingShelf/></View>}{stage>=2&&<View key={'second:'+storyLanguage} style={{gap:20}}><UpdateTodayShelf onOpen={story=>openStory(story.id)}/><EditorWeeklyPicksShelf onOpen={openStory}/><WeeklyUpdateShelf onOpen={story=>openStory(story.id)}/></View>}{stage>=3&&<View key={'third:'+storyLanguage} style={{gap:20}}><NewArrivalsShelf storyType="novel" onOpen={openStory}/><RankingShelf storyType="novel" onOpen={openStory}/><HomeEditorialShelf kind="event" active={active} onOpen={openStory}/><ShortCompletedShelf active={active} onOpen={openStory}/><YouMightLikeShelf storyType="novel" onOpenStory={openStory}/></View>}</View>;
}
