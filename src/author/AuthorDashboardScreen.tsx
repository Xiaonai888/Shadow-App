/**
 * Native Author Dashboard layout based on Web-React-2/src/pages/Author/AuthorDashboardPage.jsx.
 * Existing owner-authenticated hooks and API contracts are retained unchanged.
 * Read-only editor limitation is explicit; Story Manager uses the existing native route.
 */
import React,{useMemo,useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAuthorDashboard} from './useAuthorDashboard';
import {useAuthorProfile} from './useAuthorProfile';
import {useOwnedStories} from './useOwnedStories';
import {AuthorDashboardHero} from './AuthorDashboardHero';
import {AuthorDashboardCounterBar} from './AuthorDashboardCounterBar';
import {AuthorDashboardStoryShelf} from './AuthorDashboardStoryShelf';
import {AuthorDashboardInsights} from './AuthorDashboardInsights';
import {AuthorStoryCover} from './AuthorStoryCard';
import {type Period} from './authorDashboardTypes';

const copy={
 km:{title:'ផ្ទាំងគ្រប់គ្រង',published:'បានផ្សាយ',draft:'ព្រាង',views:'ការមើល',likes:'ចូលចិត្ត',stories:'រឿង',keep:'បន្តការសរសេររបស់អ្នក',continue:'បន្តសរសេរ',latest:'កែថ្មីៗ',empty:'មិនទាន់មានរឿង',error:'មិនអាចផ្ទុកបាន',refresh:'ផ្ទុកឡើងវិញ',episodes:'ភាគ',comments:'មតិ',manage:'គ្រប់គ្រង',read:'អានរឿង',readOnly:'ការកែ និងបន្ថែមភាគនៅមិនទាន់មានក្នុង App',greeting:'សួស្តី'},
 en:{title:'Dashboard',published:'Published',draft:'Drafts',views:'Views',likes:'Likes',stories:'Stories',keep:'Keep writing your stories',continue:'Continue Writing',latest:'Recently updated',empty:'No stories yet',error:'Unable to load stories',refresh:'Refresh',episodes:'Episodes',comments:'Comments',manage:'Manage',read:'Read story',readOnly:'Editing and adding episodes is not available in App yet',greeting:'Hello'},
 zh:{title:'控制台',published:'已发布',draft:'草稿',views:'浏览',likes:'喜欢',stories:'作品',keep:'继续写作',continue:'继续创作',latest:'最近修改',empty:'暂无作品',error:'作品加载失败',refresh:'刷新',episodes:'章节',comments:'评论',manage:'管理',read:'阅读',readOnly:'App暂不支持编辑或添加章节',greeting:'你好'},
 ja:{title:'ダッシュボード',published:'公開済み',draft:'下書き',views:'閲覧',likes:'いいね',stories:'作品',keep:'執筆を続けましょう',continue:'執筆を続ける',latest:'最近更新',empty:'作品なし',error:'作品を取得できません',refresh:'更新',episodes:'話',comments:'コメント',manage:'管理',read:'読む',readOnly:'アプリでは編集・エピソード追加は未対応',greeting:'こんにちは'},
 ko:{title:'대시보드',published:'게시됨',draft:'초안',views:'조회',likes:'좋아요',stories:'작품',keep:'계속 작성하세요',continue:'계속 쓰기',latest:'최근 수정',empty:'작품 없음',error:'작품 로딩 실패',refresh:'새로고침',episodes:'회차',comments:'댓글',manage:'관리',read:'읽기',readOnly:'앱에서 편집 및 회차 추가는 아직 지원하지 않음',greeting:'안녕하세요'},
};
export function AuthorDashboardScreen({account}:{account:Account}){
 const {language,theme}=useAppState();const {openAuthorManager}=useNavigation();const t=copy[language];
 const [period,setPeriod]=useState<Period>('28d');const [selectedId,setSelectedId]=useState('');
 const profile=useAuthorProfile(account);
 const dashboard=useAuthorDashboard(account,period);
 const owned=useOwnedStories(account);
 const author=profile.result?.kind==='profile'?profile.result.value:null;
 const stories=useMemo(()=>[...owned.items].sort((a,b)=>(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0)),[owned.items]);
 const selected=stories.find(x=>x.id===selectedId)||stories[0]||null;
 const latest=stories[0]||null;
 const counters=[
  {label:t.published,value:owned.items.filter(x=>x.status==='published').length,symbol:'▤'},
  {label:t.draft,value:owned.items.filter(x=>x.status==='draft').length,symbol:'▧'},
  {label:t.views,value:owned.items.reduce<number>((sum,x)=>sum+x.views,0),symbol:'◉'},
  {label:t.likes,value:owned.items.reduce<number>((sum,x)=>sum+x.likes,0),symbol:'♥'},
 ];
 return <View style={{backgroundColor:theme.page}}>
  <AuthorDashboardHero name={author?.name||''} avatar={author?.avatar} title={t.title} subtitle={t.keep} greeting={t.greeting}/>
  <View style={{marginTop:-28,borderTopLeftRadius:20,borderTopRightRadius:20,backgroundColor:theme.page,paddingHorizontal:16,paddingTop:18,paddingBottom:30,gap:18}}>
   <AuthorDashboardCounterBar items={counters}/>
   {profile.error?<Text accessibilityRole="alert" style={{fontSize:12,color:theme.danger}}>{t.error}</Text>:null}
   {latest?<View style={{gap:10}}>
    <Text style={{fontSize:16,fontWeight:'800',color:theme.text}}>{t.continue}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${t.manage}: ${latest.title}`} onPress={()=>openAuthorManager(latest.id)} style={{flexDirection:'row',gap:12,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,borderRadius:12,padding:12,alignItems:'center'}}>
     <AuthorStoryCover story={latest} width={78} height={104}/>
     <View style={{flex:1,gap:5}}><Text style={{fontSize:10,fontWeight:'800',color:'#7951f4'}}>{t.latest}</Text><Text numberOfLines={2} style={{fontSize:16,fontWeight:'800',color:theme.text}}>{latest.title}</Text><Text style={{fontSize:11,color:theme.secondary}}>Ep {latest.episodes}</Text><Text style={{fontSize:12,fontWeight:'800',color:'#7444df'}}>{t.manage}  ›</Text></View>
    </Pressable>
   </View>:null}
   {owned.loading&&stories.length===0?<ActivityIndicator color={theme.icon}/>:null}
   {owned.error?<View style={{gap:6}}><Text accessibilityRole="alert" style={{fontSize:12,color:theme.danger}}>{t.error}</Text><Pressable accessibilityRole="button" onPress={owned.refresh} style={{minHeight:40,justifyContent:'center'}}><Text style={{color:theme.text,fontWeight:'700'}}>{t.refresh}</Text></Pressable></View>:null}
   <AuthorDashboardStoryShelf stories={stories} selected={selected} onSelect={setSelectedId} labels={{heading:t.stories,empty:t.empty,views:t.views,likes:t.likes,comments:t.comments,episodes:t.episodes,manage:t.manage,read:t.read,readOnly:t.readOnly}}/>
   <AuthorDashboardInsights data={dashboard.data} loading={dashboard.loading} error={dashboard.error} period={period} onPeriod={setPeriod} onRefresh={dashboard.refresh}/>
   <Pressable accessibilityRole="button" disabled={owned.loading} onPress={owned.refresh} style={{alignSelf:'center',minHeight:44,justifyContent:'center',paddingHorizontal:16,opacity:owned.loading?0.5:1}}><Text style={{fontSize:12,color:theme.secondary}}>{t.refresh} {t.stories}</Text></Pressable>
  </View>
 </View>;
}
