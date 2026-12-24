/**
 * Read-only Author Insights screen based on Web AuthorInsightsPage.jsx.
 * Uses existing owner-authorized dashboard and story summary endpoints only;
 * it does NOT claim the yet-unported Web /me/insights chart-series API.
 */
import React,{useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAuthorDashboard} from './useAuthorDashboard';
import {useOwnedStories} from './useOwnedStories';
import {shortCount} from './AuthorStoryCard';
import {AuthorInsightsTopStories} from './AuthorInsightsTopStories';
import type {Period} from './authorDashboardTypes';
import type {Language} from '../ui/theme';

type Labels={title:string;back:string;subtitle:string;loading:string;retry:string;error:string;periods:[string,string,string];storyReads:string;pageViews:string;interactions:string;newFollowers:string;comments:string;stories:string;topStories:string;noPublished:string;views:string;likes:string;allTime:string;monthlyGifts:string;monthlyGiftsNote:string;overview:string};
const words:Record<Language,Labels>={
 km:{title:'Insights',back:'ត្រឡប់ក្រោយ',subtitle:'មើលអ្វីដែលអ្នកអានចូលចិត្ត',loading:'កំពុងផ្ទុកទិន្នន័យ',retry:'សាកម្តងទៀត',error:'មិនអាចផ្ទុក Insights បាន',periods:['៧ ថ្ងៃ','២៨ ថ្ងៃ','៣០ ថ្ងៃ'],storyReads:'ការអានរឿង',pageViews:'ការមើលទំព័រ',interactions:'អន្តរកម្ម',newFollowers:'អ្នកតាមថ្មី',comments:'មតិយោបល់',stories:'រឿង',topStories:'រឿងកំពូល',noPublished:'មិនទាន់មានរឿងបានផ្សាយ',views:'មើល',likes:'ចូលចិត្ត',allTime:'ទិន្នន័យរឿងសរុបទាំងអស់',monthlyGifts:'អំណោយប្រចាំខែ',monthlyGiftsNote:'សរុបបច្ចុប្បន្ន',overview:'ប្រសិទ្ធភាពរឿង'},
 en:{title:'Insights',back:'Back',subtitle:'See what readers love',loading:'Loading insights',retry:'Try again',error:'Unable to load insights',periods:['7 Days','28 Days','30 Days'],storyReads:'Story Reads',pageViews:'Page Views',interactions:'Interactions',newFollowers:'New Followers',comments:'Comments',stories:'Stories',topStories:'Top Stories',noPublished:'No published stories yet',views:'views',likes:'likes',allTime:'All-time story totals',monthlyGifts:'Monthly Gifts',monthlyGiftsNote:'Current monthly total',overview:'STORY PERFORMANCE'},
 zh:{title:'数据分析',back:'返回',subtitle:'看看读者喜欢什么',loading:'加载数据',retry:'重试',error:'无法加载数据',periods:['7天','28天','30天'],storyReads:'作品阅读',pageViews:'页面浏览',interactions:'互动',newFollowers:'新增粉丝',comments:'评论',stories:'作品',topStories:'热门作品',noPublished:'没有已发布的作品',views:'浏览',likes:'点赞',allTime:'作品累计数据',monthlyGifts:'月度礼物',monthlyGiftsNote:'本月合计',overview:'作品表现'},
 ja:{title:'インサイト',back:'戻る',subtitle:'読者に人気の内容を確認',loading:'読み込み中',retry:'再試行',error:'読み込みできません',periods:['7日間','28日間','30日間'],storyReads:'作品閲覧',pageViews:'ページ閲覧',interactions:'交流',newFollowers:'新規フォロワー',comments:'コメント',stories:'作品',topStories:'人気作品',noPublished:'公開済みの作品はありません',views:'閲覧',likes:'いいね',allTime:'作品の累計',monthlyGifts:'月間ギフト',monthlyGiftsNote:'今月の合計',overview:'作品実績'},
 ko:{title:'인사이트',back:'뒤로',subtitle:'독자가 좋아하는 콘텐츠 보기',loading:'불러오는 중',retry:'다시 시도',error:'불러오기 실패',periods:['7일','28일','30일'],storyReads:'작품 읽기',pageViews:'페이지 조회',interactions:'상호작용',newFollowers:'신규 팔로워',comments:'댓글',stories:'작품',topStories:'인기 작품',noPublished:'게시된 작품이 없습니다',views:'조회',likes:'좋아요',allTime:'작품 누적 수치',monthlyGifts:'월간 선물',monthlyGiftsNote:'이번 달 합계',overview:'작품 실적'},
};
const range:ReadonlyArray<Period>=['7d','28d','30d'];
export function AuthorInsightsScreen({account}:{account:Account}){
 const {theme,language}=useAppState();const {back,openMinePage}=useNavigation();const t=words[language];
 const [period,setPeriod]=useState<Period>('28d');
 const metrics=useAuthorDashboard(account,period);const owned=useOwnedStories(account);
 const data=metrics.data;
 const cards=data?[
  {key:'reads',label:t.storyReads,value:data.totals.story_reads},
  {key:'pageViews',label:t.pageViews,value:data.totals.page_views},
  {key:'interactions',label:t.interactions,value:data.totals.interactions},
  {key:'followers',label:t.newFollowers,value:data.totals.new_followers},
  {key:'comments',label:t.comments,value:data.totals.comments},
  {key:'gifts',label:t.monthlyGifts,value:data.overview.monthly_gifts},
 ]:[];
 return <View style={{gap:16,paddingBottom:20}}>
  <View style={{flexDirection:'row',alignItems:'center',minHeight:46,borderBottomWidth:1,borderColor:theme.border,backgroundColor:theme.surface,marginHorizontal:-16,paddingHorizontal:12}}>
   <Pressable accessibilityRole="button" accessibilityLabel={t.back} onPress={back} style={{width:44,minHeight:44,justifyContent:'center'}}><Text style={{fontSize:24,color:theme.text}}>{'<'}</Text></Pressable>
   <Text style={{flex:1,textAlign:'center',fontWeight:'700',fontSize:16,color:theme.text}}>{t.title}</Text>
   <View style={{width:44}}/>
  </View>
  <View style={{gap:4}}><Text style={{color:'#7C4DFF',fontSize:11,fontWeight:'700',letterSpacing:1}}>{t.overview}</Text><Text style={{color:theme.text,fontSize:22,fontWeight:'700'}}>{t.subtitle}</Text></View>
  <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{range.map((p,i)=><Pressable key={p} accessibilityRole="button" accessibilityState={{selected:period===p}} onPress={()=>setPeriod(p)} style={{borderRadius:22,borderWidth:1,borderColor:period===p?'#7C4DFF':theme.border,backgroundColor:period===p?'#7C4DFF':theme.surface,paddingHorizontal:16,minHeight:40,justifyContent:'center'}}><Text style={{fontSize:12,color:period===p?'#fff':theme.secondary}}>{t.periods[i]}</Text></Pressable>)}</View>
  {data?<Text style={{fontSize:11,color:theme.secondary}}>{data.from} – {data.to}</Text>:null}
  {metrics.loading&&!data?<ActivityIndicator color={theme.icon}/>:null}
  {metrics.error?<View style={{gap:8,padding:12,borderRadius:12,backgroundColor:theme.surface}}><Text accessibilityRole="alert" style={{fontSize:12,color:theme.danger}}>{t.error}</Text><Pressable accessibilityRole="button" onPress={metrics.refresh} style={{padding:10}}><Text style={{color:theme.link}}>{t.retry}</Text></Pressable></View>:null}
  {data?<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:10}}>{cards.map(card=><View key={card.key} style={{width:'48%',backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,borderRadius:14,padding:14,gap:10}}><Text numberOfLines={2} style={{fontSize:10,color:theme.secondary}}>{card.label}</Text><Text style={{fontSize:22,fontWeight:'700',color:theme.text}}>{shortCount(card.value)}</Text></View>)}</View>:null}
  {owned.loading&&owned.items.length===0?<ActivityIndicator color={theme.icon}/>:null}
  {owned.error?<View style={{gap:6}}><Text accessibilityRole="alert" style={{color:theme.danger,fontSize:12}}>{t.error}</Text><Pressable accessibilityRole="button" onPress={owned.refresh}><Text style={{color:theme.link,padding:10}}>{t.retry}</Text></Pressable></View>:null}
  {!owned.loading||owned.items.length>0?<AuthorInsightsTopStories stories={owned.items} heading={t.topStories} empty={t.noPublished} viewsLabel={t.views} likesLabel={t.likes} allTimeLabel={t.allTime}/>:null}
  <Pressable accessibilityRole="button" onPress={()=>openMinePage('write')} style={{borderRadius:20,minHeight:44,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface}}><Text style={{fontSize:12,color:theme.text}}>{t.stories}</Text></Pressable>
 </View>;
}
