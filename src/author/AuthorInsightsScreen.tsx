/**
 * Read-only author Insights Web parity step.
 * One authenticated GET /api/authors/me/dashboard per selected period using existing hook/cache.
 * Web: AuthorInsightsPage.jsx @ 28e1a8518d48ccf1bf20c464fe2c096d1b395609.
 */
import React,{useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAuthorDashboard} from './useAuthorDashboard';
import {shortCount} from './AuthorStoryCard';
import {AuthorInsightsTopStories} from './AuthorInsightsTopStories';
import {AuthorInsightsChart} from './AuthorInsightsChart';
import {AuthorInsightsEngagement} from './AuthorInsightsEngagement';
import type {Period} from './authorDashboardTypes';
import type {Language} from '../ui/theme';

type Labels={title:string;back:string;subtitle:string;loading:string;retry:string;error:string;periods:[string,string,string];storyReads:string;pageViews:string;interactions:string;newFollowers:string;comments:string;topStories:string;noPublished:string;views:string;likes:string;gifts:string;allTime:string;overview:string;viewAll:string;readerEngagement:string;chartLabel:string;start:string;mid:string;now:string};
const words:Record<Language,Labels>={
 km:{title:'Insights',back:'ត្រឡប់ក្រោយ',subtitle:'មើលអ្វីដែលអ្នកអានចូលចិត្ត',loading:'កំពុងផ្ទុក Insights',retry:'សាកម្តងទៀត',error:'មិនអាចផ្ទុក Insights បាន',periods:['៧ ថ្ងៃ','២៨ ថ្ងៃ','៣០ ថ្ងៃ'],storyReads:'ការអានសរុប',pageViews:'ការមើលទំព័រ',interactions:'អន្តរកម្ម',newFollowers:'អ្នកតាមថ្មី',comments:'មតិ',topStories:'រឿងកំពូល',noPublished:'មិនទាន់មានរឿងបានផ្សាយ',views:'មើល',likes:'ចូលចិត្ត',gifts:'អំណោយ',allTime:'សរុបទាំងអស់',overview:'ប្រសិទ្ធភាពរឿង',viewAll:'មើលទាំងអស់',readerEngagement:'ការចូលរួមរបស់អ្នកអាន',chartLabel:'ក្រាហ្វការអានរឿង',start:'ចាប់ផ្ដើម',mid:'កណ្ដាល',now:'ឥឡូវ'},
 en:{title:'Insights',back:'Back',subtitle:'See what readers love',loading:'Loading insights',retry:'Try again',error:'Unable to load insights',periods:['7 Days','28 Days','30 Days'],storyReads:'Total Reads',pageViews:'Page Views',interactions:'Interactions',newFollowers:'New Followers',comments:'Comments',topStories:'Top Stories',noPublished:'No published stories yet',views:'views',likes:'likes',gifts:'Gifts',allTime:'All time',overview:'STORY PERFORMANCE',viewAll:'View all',readerEngagement:'Reader Engagement',chartLabel:'Story reads chart',start:'Start',mid:'Mid',now:'Now'},
 zh:{title:'数据分析',back:'返回',subtitle:'看看读者喜欢什么',loading:'加载数据',retry:'重试',error:'无法加载数据',periods:['7天','28天','30天'],storyReads:'总阅读量',pageViews:'页面浏览',interactions:'互动',newFollowers:'新增粉丝',comments:'评论',topStories:'热门作品',noPublished:'没有已发布的作品',views:'浏览',likes:'点赞',gifts:'礼物',allTime:'全部时间',overview:'作品表现',viewAll:'查看全部',readerEngagement:'读者互动',chartLabel:'作品阅读图表',start:'开始',mid:'中间',now:'现在'},
 ja:{title:'インサイト',back:'戻る',subtitle:'読者に人気の内容を確認',loading:'読み込み中',retry:'再試行',error:'読み込みできません',periods:['7日間','28日間','30日間'],storyReads:'総閲覧数',pageViews:'ページ閲覧',interactions:'交流',newFollowers:'新規フォロワー',comments:'コメント',topStories:'人気作品',noPublished:'公開済みの作品はありません',views:'閲覧',likes:'いいね',gifts:'ギフト',allTime:'全期間',overview:'作品実績',viewAll:'すべて表示',readerEngagement:'読者エンゲージメント',chartLabel:'作品閲覧チャート',start:'開始',mid:'中間',now:'現在'},
 ko:{title:'인사이트',back:'뒤로',subtitle:'독자가 좋아하는 콘텐츠 보기',loading:'불러오는 중',retry:'다시 시도',error:'불러오기 실패',periods:['7일','28일','30일'],storyReads:'총 읽기',pageViews:'페이지 조회',interactions:'상호작용',newFollowers:'신규 팔로워',comments:'댓글',topStories:'인기 작품',noPublished:'게시된 작품이 없습니다',views:'조회',likes:'좋아요',gifts:'선물',allTime:'전체 기간',overview:'작품 실적',viewAll:'모두 보기',readerEngagement:'독자 참여',chartLabel:'작품 읽기 그래프',start:'시작',mid:'중간',now:'현재'},
};
const range:ReadonlyArray<Period>=['7d','28d','30d'];
export function AuthorInsightsScreen({account}:{account:Account}){
 const {theme,language}=useAppState();const {openMinePage}=useNavigation();const t=words[language];
 const [period,setPeriod]=useState<Period>('28d');
 const metrics=useAuthorDashboard(account,period);
 const data=metrics.data;
 const cards=data?[
  {key:'pageViews',label:t.pageViews,value:data.totals.page_views,icon:'◉'},
  {key:'interactions',label:t.interactions,value:data.totals.interactions,icon:'♡'},
  {key:'followers',label:t.newFollowers,value:data.totals.new_followers,icon:'♙'},
  {key:'comments',label:t.comments,value:data.totals.comments,icon:'▢'},
 ]:[];
 return <View style={{gap:16,paddingBottom:18}}>
  <View style={{flexDirection:'row',alignItems:'center',height:56,borderBottomWidth:1,borderColor:theme.border,backgroundColor:theme.surface,marginHorizontal:-16,paddingHorizontal:8}}>
   <Pressable accessibilityRole="button" accessibilityLabel={t.back} onPress={()=>openMinePage('dashboard')} style={{width:44,minHeight:44,justifyContent:'center'}}><Text style={{fontSize:24,color:theme.text}}>{'<'}</Text></Pressable>
   <Text style={{flex:1,textAlign:'center',fontSize:15,fontWeight:'600',color:theme.text}}>{t.title}</Text>
   <View style={{width:44}}/>
  </View>
  <View style={{gap:7}}><Text style={{color:'#8061E8',fontSize:10,fontWeight:'700',letterSpacing:1.2}}>{t.overview}</Text><Text style={{color:theme.text,fontSize:24,fontWeight:'700'}}>{t.subtitle}</Text></View>
  <View style={{flexDirection:'row',gap:8}}>{range.map((p,i)=><Pressable key={p} accessibilityRole="button" accessibilityState={{selected:period===p}} onPress={()=>setPeriod(p)} style={{flex:1,borderRadius:12,borderWidth:1,borderColor:period===p?'#7C3AED':theme.border,backgroundColor:period===p?'#7C3AED':theme.soft,minHeight:40,justifyContent:'center',alignItems:'center'}}><Text style={{fontSize:11,color:period===p?'#fff':theme.secondary}}>{t.periods[i]}</Text></Pressable>)}</View>
  {metrics.loading&&!data?<View style={{minHeight:100,justifyContent:'center'}}><ActivityIndicator color={theme.icon}/><Text style={{textAlign:'center',color:theme.secondary,fontSize:12,marginTop:8}}>{t.loading}</Text></View>:null}
  {metrics.error?<Pressable accessibilityRole="button" onPress={metrics.refresh} style={{padding:14,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,borderRadius:14}}><Text accessibilityRole="alert" style={{color:theme.danger,fontSize:12}}>{t.error} · {t.retry}</Text></Pressable>:null}
  {data?<>
   <View style={{borderRadius:14,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,padding:16}}>
    <View style={{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
     <View><Text style={{fontSize:11,color:theme.muted,fontWeight:'600'}}>{t.storyReads}</Text><Text style={{fontSize:36,fontWeight:'700',color:theme.text,marginTop:3}}>{shortCount(data.totals.story_reads)}</Text></View>
     <Text style={{fontSize:9,color:'#7250DC',backgroundColor:'#F1ECFF',paddingHorizontal:12,paddingVertical:6,borderRadius:20}}>{t.periods[range.indexOf(period)]}</Text>
    </View>
    <Text style={{fontSize:10,color:theme.muted,marginTop:8}}>{data.from} – {data.to}</Text>
    <AuthorInsightsChart series={data.analytics} label={t.chartLabel} start={t.start} middle={t.mid} end={t.now}/>
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12}}>{cards.map(card=><View key={card.key} style={{width:'48%',backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,borderRadius:14,padding:14,gap:7}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text numberOfLines={2} style={{flex:1,fontSize:10,color:theme.secondary}}>{card.label}</Text><View style={{height:34,width:34,borderRadius:17,backgroundColor:'#F2EDFF',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:17,color:'#7C4DFF'}}>{card.icon}</Text></View></View><Text style={{fontSize:22,fontWeight:'700',color:theme.text}}>{shortCount(card.value)}</Text></View>)}</View>
   <AuthorInsightsTopStories stories={data.topStories} heading={t.topStories} empty={t.noPublished} viewsLabel={t.views} likesLabel={t.likes} viewAllLabel={t.viewAll}/>
   <AuthorInsightsEngagement heading={t.readerEngagement} allTime={t.allTime} likesLabel={t.likes} commentsLabel={t.comments} giftsLabel={t.gifts} likes={data.engagement.likes} comments={data.engagement.comments} gifts={data.overview.monthly_gifts}/>
  </>:null}
 </View>;
}
