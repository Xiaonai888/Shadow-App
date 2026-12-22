import React,{useState} from 'react';
import {Pressable,Text,View} from 'react-native';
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
// Development preview only. No fake story routes, exposure events or authenticated requests.
// Continue Reading is deliberately deferred until a real session and episode route exist.
const words={km:'ទាញផ្នែករឿងទាំងអស់',en:'Load Home shelves',zh:'加载首页栏目',ja:'ホームの作品を読み込む',ko:'홈 작품 불러오기'};
export function HomeShelves(){
 const {storyLanguage,language,styles}=useAppState();
 const [enabled,setEnabled]=useState(false);
 const {openStory}=useNavigation();
 return <View style={{gap:20}}>
 {!enabled&&<Pressable accessibilityRole="button" style={styles.button} onPress={()=>setEnabled(true)}><Text style={styles.buttonText}>{words[language]}</Text></Pressable>}
 {enabled&&<View key={storyLanguage} style={{gap:20}}><ShadowExclusiveShelf onOpen={openStory}/><DailyPicksShelf storyType="novel" onOpenStory={openStory}/></View>}
 <TrendingShelf/>
 {enabled&&<View key={'rest:'+storyLanguage} style={{gap:20}}>
 <UpdateTodayShelf onOpen={story=>openStory(story.id)}/><EditorWeeklyPicksShelf onOpen={openStory}/><WeeklyUpdateShelf onOpen={story=>openStory(story.id)}/><NewArrivalsShelf storyType="novel" onOpen={openStory}/><RankingShelf storyType="novel" onOpen={openStory}/><YouMightLikeShelf storyType="novel" onOpenStory={openStory}/>
 </View>}
 </View>;
}
