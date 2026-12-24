// Native layout from Web AuthorDashboardPage.jsx; no unimplemented editing or event action is faked.
import React,{useMemo,useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {periods,overviewKeys,totalKeys,type Period} from './authorDashboardTypes';
import {useAuthorDashboard} from './useAuthorDashboard';
import {useAuthorProfile} from './useAuthorProfile';
import {useOwnedStories} from './useOwnedStories';
import {AuthorStoryCover,shortCount} from './AuthorStoryCard';
import type {OwnedStory} from './myStoriesApi';
const copy={
 km:{title:'ផ្ទាំងគ្រប់គ្រង',published:'បានផ្សាយ',draft:'ព្រាង',views:'ការមើល',likes:'ចូលចិត្ត',stories:'រឿង',keep:'បន្តការសរសេររបស់អ្នក',continue:'បន្តសរសេរ',latest:'រឿងថ្មីៗ',empty:'មិនទាន់មានរឿង',error:'មិនអាចផ្ទុកបាន',refresh:'ផ្ទុកឡើងវិញ',overview:'សរុប',period:'តាមរយៈពេល',noEditor:'ការកែ និងបន្ថែមភាគមាននៅលើ Web ប៉ុណ្ណោះ',read:'អានរឿង',episodes:'ភាគ',comments:'មតិ'},
 en:{title:'Dashboard',published:'Published',draft:'Drafts',views:'Views',likes:'Likes',stories:'Stories',keep:'Keep writing your stories',continue:'Continue Writing',latest:'Recently',empty:'No stories yet',error:'Unable to load',refresh:'Refresh',overview:'Overview',period:'Selected period',noEditor:'Editing and adding episodes is available on Web only',read:'Read story',episodes:'Episodes',comments:'Comments'},
 zh:{title:'控制台',published:'已发布',draft:'草稿',views:'浏览',likes:'喜欢',stories:'作品',keep:'继续写作',continue:'继续创作',latest:'最近',empty:'暂无作品',error:'加载失败',refresh:'刷新',overview:'总览',period:'所选期间',noEditor:'编辑和新增章节仅在网页版提供',read:'阅读',episodes:'章节',comments:'评论'},
 ja:{title:'ダッシュボード',published:'公開済み',draft:'下書き',views:'閲覧',likes:'いいね',stories:'作品',keep:'執筆を続けましょう',continue:'執筆を続ける',latest:'最近',empty:'作品なし',error:'読み込み失敗',refresh:'更新',overview:'概要',period:'選択期間',noEditor:'編集と話の追加はWeb版のみ',read:'作品を読む',episodes:'話',comments:'コメント'},
 ko:{title:'대시보드',published:'게시됨',draft:'초안',views:'조회',likes:'좋아요',stories:'작품',keep:'계속 작성하세요',continue:'계속 쓰기',latest:'최근',empty:'작품 없음',error:'불러오기 실패',refresh:'새로고침',overview:'개요',period:'선택 기간',noEditor:'편집 및 회차 추가는 웹에서만 가능합니다',read:'읽기',episodes:'회차',comments:'댓글'},
};
const metrics=['Stories','Episodes','Followers','Posts','Story views','Monthly gifts','Page views','Story reads','Interactions','New followers','Comments'];
const metricsKm=['រឿង','ភាគ','អ្នកតាមដាន','ប្រកាស','ការមើលរឿង','អំណោយខែនេះ','ការមើលទំព័រ','ការអានរឿង','អន្តរកម្ម','អ្នកតាមថ្មី','មតិ'];
const periodLabels={km:['ថ្ងៃនេះ','៧ថ្ងៃ','២៨ថ្ងៃ','៣០ថ្ងៃ'],en:['Today','7 days','28 days','30 days'],zh:['今天','7天','28天','30天'],ja:['今日','7日','28日','30日'],ko:['오늘','7일','28일','30일']};
function displayStatus(status:string){return status==='published'?'Published':status==='reviewing'?'Reviewing':status==='scheduled'?'Scheduled':'Draft';}
export function AuthorDashboardScreen({account}:{account:Account}){
 const {language,theme}=useAppState();const {openStory}=useNavigation();const w=copy[language];
 const [period,setPeriod]=useState<Period>('28d');const [selectedId,setSelectedId]=useState('');
 const profile=useAuthorProfile(account);const d=useAuthorDashboard(account,period);const owned=useOwnedStories(account);
 const author=profile.result?.kind==='profile'?profile.result.value:null;
 const ordered=useMemo(()=>[...owned.items].sort((a,b)=>(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0)),[owned.items]);
 const selected=ordered.find(x=>x.id===selectedId)||ordered[0]||null;
 const counters=[
  [owned.items.filter(x=>x.status==='published').length,w.published,'▤'],
  [owned.items.filter(x=>x.status==='draft').length,w.draft,'▧'],
  [owned.items.reduce((a,x)=>a+x.views,0),w.views,'◉'],
  [owned.items.reduce((a,x)=>a+x.likes,0),w.likes,'♥'],
 ] as const;
 const metric=(label:string,value:number)=><View key={label} style={{width:'48%',padding:12,borderWidth:1,borderColor:theme.border,borderRadius:12,backgroundColor:theme.surface,gap:6}}><Text style={{color:theme.secondary,fontSize:11}}>{label}</Text><Text style={{fontWeight:'800',fontSize:19,color:theme.text}}>{shortCount(value)}</Text></View>;
 const cover=(story:OwnedStory)=><Pressable key={story.id} accessibilityRole="button" accessibilityState={{selected:story.id===selected?.id}} onPress={()=>setSelectedId(story.id)} style={{width:100,alignItems:'center',marginRight:12}}>
  <View style={{borderRadius:11,borderWidth:story.id===selected?.id?2:0,borderColor:'#8050e8',padding:story.id===selected?.id?2:0}}><AuthorStoryCover story={story} width={94} height={126}/></View>
  <Text style={{fontSize:10,fontWeight:'700',color:theme.secondary,marginTop:6}} numberOfLines={1}>Ep {story.episodes}</Text>
  <View style={{height:6,width:story.id===selected?.id?21:6,backgroundColor:story.id===selected?.id?'#7c4dea':'#d7cbed',borderRadius:5,marginTop:7}}/>
 </Pressable>;
 return <View style={{gap:0}}>
   <View style={{height:225,backgroundColor:'#6635b0',paddingHorizontal:16,paddingTop:16,paddingBottom:30,justifyContent:'space-between',overflow:'hidden'}}>
    <View style={{position:'absolute',width:240,height:240,right:-70,top:-65,borderRadius:140,backgroundColor:'#8c67e3',opacity:0.65}}/>
    <View style={{position:'absolute',width:180,height:180,left:-85,bottom:-90,borderRadius:100,backgroundColor:'#4a2494',opacity:0.8}}/>
    <Text style={{fontSize:15,color:'#fff',fontWeight:'600',textAlign:'center'}}>{w.title}</Text>
    <View style={{flexDirection:'row',alignItems:'center',gap:16}}>
     <View style={{height:72,width:72,borderRadius:36,backgroundColor:'#2b174f',borderColor:'#fff',borderWidth:1,justifyContent:'center',alignItems:'center',overflow:'hidden'}}>
      {author?.avatar?<Image source={{uri:author.avatar}} style={{height:70,width:70}}/>:<Text style={{fontSize:24,fontWeight:'800',color:'#fff'}}>{(author?.name||'A').charAt(0)}</Text>}
     </View>
     <View style={{flex:1,gap:5}}><Text style={{fontSize:12,color:'#ffffffcc'}}>{w.title}</Text><Text numberOfLines={1} style={{fontSize:20,fontWeight:'800',color:'#fff'}}>{author?.name||''}</Text><Text style={{fontSize:11,color:'#ffffffbb'}}>{w.keep}</Text></View>
    </View>
   </View>
   <View style={{backgroundColor:theme.page,borderTopLeftRadius:20,borderTopRightRadius:20,marginTop:-28,paddingHorizontal:16,paddingTop:16,paddingBottom:24,gap:20}}>
    <View style={{flexDirection:'row',backgroundColor:theme.surface,paddingVertical:14,paddingHorizontal:4,borderRadius:12,borderColor:theme.border,borderWidth:1}}>
     {counters.map(([num,label,icon],i)=><View key={label} style={{flex:1,alignItems:'center',gap:7,borderRightWidth:i===3?0:1,borderColor:theme.border,paddingHorizontal:2}}><Text style={{color:'#8b74ea',fontSize:17}}>{icon}</Text><Text style={{color:theme.text,fontSize:17,fontWeight:'900'}} numberOfLines={1}>{shortCount(num)}</Text><Text style={{color:theme.muted,fontSize:9,fontWeight:'700'}} numberOfLines={1}>{label}</Text></View>)}
    </View>
    {ordered.length>0?<View style={{gap:10}}><Text style={{color:theme.text,fontSize:16,fontWeight:'800'}}>{w.continue}</Text><View style={{borderRadius:12,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,padding:12,flexDirection:'row',gap:12}}>
     <AuthorStoryCover story={ordered[0]} width={86} height={108}/><View style={{flex:1,justifyContent:'center',gap:6}}><Text style={{color:'#7951f4',fontSize:10,fontWeight:'700'}}>{w.latest}</Text><Text numberOfLines={2} style={{color:theme.text,fontSize:16,fontWeight:'800'}}>{ordered[0].title}</Text><Text style={{color:theme.secondary,fontSize:11}}>Ep {ordered[0].episodes}</Text><Text style={{color:theme.muted,fontSize:11}}>{w.noEditor}</Text></View>
    </View></View>:null}
    <View style={{gap:12}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={{fontWeight:'800',fontSize:18,color:theme.text}}>{w.stories}</Text><Text style={{fontSize:11,color:theme.secondary}}>{owned.items.length}</Text></View>
     {owned.loading&&owned.items.length===0?<ActivityIndicator color={theme.icon}/>:owned.error?<Text style={{fontSize:12,color:theme.danger}}>{w.error}</Text>:ordered.length===0?<Text style={{color:theme.muted}}>{w.empty}</Text>:
      <><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingVertical:4}}>{ordered.map(cover)}</ScrollView>
       {selected?<View style={{padding:16,backgroundColor:theme.surface,borderRadius:12,borderWidth:1,borderColor:theme.border,gap:12}}>
        <Text numberOfLines={1} style={{color:theme.text,fontSize:19,fontWeight:'900'}}>{selected.title}</Text>
        <View style={{flexDirection:'row',gap:7,flexWrap:'wrap'}}>{[selected.type,selected.genre,displayStatus(selected.status)].filter(Boolean).map((tag,i)=><View key={i} style={{backgroundColor:'#f0eaff',paddingHorizontal:10,paddingVertical:5,borderRadius:18}}><Text style={{fontSize:10,color:'#7040d8',fontWeight:'700'}}>{tag}</Text></View>)}</View>
        <View style={{flexDirection:'row',justifyContent:'space-around'}}>{[[selected.views,w.views],[selected.likes,w.likes],[selected.comments,w.comments],[selected.episodes,w.episodes]].map(([n,label])=><View key={label} style={{alignItems:'center',gap:4}}><Text style={{color:theme.text,fontSize:12,fontWeight:'800'}}>{shortCount(Number(n))}</Text><Text style={{color:theme.secondary,fontSize:10}}>{label}</Text></View>)}</View>
        {selected.status==='published'?<Pressable accessibilityRole="button" onPress={()=>openStory(selected.id)} style={{backgroundColor:'#6d42db',borderRadius:12,minHeight:43,justifyContent:'center',alignItems:'center'}}><Text style={{color:'#fff',fontWeight:'800',fontSize:12}}>{w.read}</Text></Pressable>:null}
        <Text style={{textAlign:'center',color:theme.muted,fontSize:11}}>{w.noEditor}</Text>
       </View>:null}</>}
    </View>
    <View style={{gap:12}}><Text style={{color:theme.text,fontSize:16,fontWeight:'800'}}>{w.overview}</Text>{d.loading&&!d.data?<ActivityIndicator color={theme.icon}/>:null}{d.error?<Text style={{color:theme.danger,fontSize:12}}>{w.error}</Text>:null}
     {d.data?<><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8}}>{overviewKeys.map((k,i)=>metric(language==='km'?metricsKm[i]:metrics[i],d.data!.overview[k]))}</View>
       <Text style={{color:theme.text,fontWeight:'800',fontSize:15}}>{w.period}</Text>
       <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{periods.map((p,i)=><Pressable key={p} accessibilityRole="button" accessibilityState={{selected:period===p}} onPress={()=>setPeriod(p)} style={{borderRadius:20,paddingHorizontal:15,paddingVertical:10,backgroundColor:p===period?'#7951f4':theme.surface}}><Text style={{color:p===period?'#fff':theme.secondary,fontSize:12}}>{periodLabels[language][i]}</Text></Pressable>)}</ScrollView>
       <Text style={{color:theme.secondary,fontSize:11}}>{d.data.from} – {d.data.to}</Text><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:8}}>{totalKeys.map((k,i)=>metric(language==='km'?metricsKm[i+6]:metrics[i+6],d.data!.totals[k]))}</View></>:null}
     <Pressable disabled={d.loading} onPress={d.refresh} style={{alignSelf:'center',padding:10}}><Text style={{color:theme.secondary,fontSize:12}}>{w.refresh}</Text></Pressable>
    </View>
    <Pressable disabled={owned.loading} onPress={owned.refresh} style={{alignSelf:'center',padding:9}}><Text style={{fontSize:11,color:theme.secondary}}>{w.refresh} {w.stories}</Text></Pressable>
   </View>
 </View>;
}
