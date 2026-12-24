// Web: src/pages/Author/AuthorStoriesPage.jsx. Owner-only read flow; editor routes are not yet native.
import React,{useMemo,useState} from 'react';
import {ActivityIndicator,Pressable,Text,TextInput,View,useWindowDimensions,ScrollView} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useOwnedStories} from './useOwnedStories';
import {AuthorStoryCard,AuthorStoryCover,shortCount} from './AuthorStoryCard';
import type {OwnedStory} from './myStoriesApi';

type Sort='updated'|'views'|'episodes'|'az';
const copy={
 km:{title:'រឿងរបស់ខ្ញុំ',all:'ទាំងអស់',published:'បានផ្សាយ',draft:'ព្រាង',views:'ការមើល',library:'បណ្ណាល័យរឿង',search:'ស្វែងរករឿង',noResults:'មិនមានរឿងដែលត្រូវនឹងការស្វែងរក',noStories:'មិនទាន់មានរឿង',continue:'បន្តសរសេរ',recently:'កែចុងក្រោយ',filters:'ស្ថានភាព',sort:'តម្រៀប',load:'ផ្ទុក ១០ រឿងទៀត',retry:'ផ្ទុកឡើងវិញ',error:'មិនអាចផ្ទុករឿងបាន',manage:'ការកែរឿងមាននៅលើ Web ប៉ុណ្ណោះ'},
 en:{title:'My Stories',all:'All',published:'Published',draft:'Draft',views:'Views',library:'Your Library',search:'Search stories',noResults:'No matching stories',noStories:'No stories yet',continue:'Continue Writing',recently:'Recently edited',filters:'Status',sort:'Sort',load:'Load 10 more',retry:'Refresh',error:'Unable to load stories',manage:'Story editing is available on Web only'},
 zh:{title:'我的作品',all:'全部',published:'已发布',draft:'草稿',views:'浏览量',library:'作品库',search:'搜索作品',noResults:'无匹配作品',noStories:'暂无作品',continue:'继续写作',recently:'最近修改',filters:'状态',sort:'排序',load:'再加载10部',retry:'刷新',error:'加载失败',manage:'作品编辑仅在网页版提供'},
 ja:{title:'自分の作品',all:'すべて',published:'公開済み',draft:'下書き',views:'閲覧数',library:'作品一覧',search:'作品を検索',noResults:'一致する作品なし',noStories:'作品なし',continue:'続きを書く',recently:'最近更新',filters:'状態',sort:'並び順',load:'さらに10作品',retry:'更新',error:'読み込み失敗',manage:'作品編集はWeb版のみ'},
 ko:{title:'내 작품',all:'전체',published:'게시됨',draft:'초안',views:'조회수',library:'작품 목록',search:'작품 검색',noResults:'일치하는 작품 없음',noStories:'작품 없음',continue:'계속 쓰기',recently:'최근 수정',filters:'상태',sort:'정렬',load:'작품 10개 더',retry:'새로고침',error:'불러오기 실패',manage:'작품 편집은 웹에서만 가능'},
};
const types=['all','novel','manga','chat_story'] as const;
const status=['all','published','draft','scheduled'] as const;
const sortOptions:ReadonlyArray<Sort>=['updated','views','episodes','az'];
const sortLabels={km:['ថ្មីៗនេះ','មើលច្រើន','ភាគច្រើន','ក–អ'],en:['Recently updated','Most viewed','Most episodes','A–Z'],zh:['最近更新','最多浏览','最多章节','A–Z'],ja:['最近更新','閲覧順','話数順','A–Z'],ko:['최근 수정','조회수','회차','가나다']};
export function AuthorStoriesScreen({account}:{account:Account}){
 const {language,theme}=useAppState();const {openAuthorManager}=useNavigation();const {width}=useWindowDimensions();const w=copy[language];
 const source=useOwnedStories(account);
 const [type,setType]=useState<typeof types[number]>('all');const [stage,setStage]=useState<typeof status[number]>('all');
 const [sort,setSort]=useState<Sort>('updated');const [query,setQuery]=useState('');const [visible,setVisible]=useState(10);
 const [showSort,setShowSort]=useState(false);const [showStatus,setShowStatus]=useState(false);const [searchOpen,setSearchOpen]=useState(false);
 const stats=useMemo(()=>({all:source.items.length,published:source.items.filter(x=>x.status==='published').length,draft:source.items.filter(x=>x.status==='draft').length,views:source.items.reduce((a,x)=>a+x.views,0)}),[source.items]);
 const rows=useMemo(()=>source.items.filter(s=>(type==='all'||s.type===type)&&(stage==='all'||stage===s.status)&&s.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).sort((a,b)=>{
  if(sort==='views')return b.views-a.views;
  if(sort==='episodes')return b.episodes-a.episodes;
  if(sort==='az')return a.title.localeCompare(b.title);
  return (Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0);
 }),[source.items,type,stage,sort,query]);
 const latest=useMemo(()=>[...source.items].sort((a,b)=>(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0))[0]||null,[source.items]);
 const twoColumns=Math.min(width-56,880);const cardWidth=Math.max(125,(twoColumns-12)/2);
 const counts=[[stats.all,w.all],[stats.published,w.published],[stats.draft,w.draft],[stats.views,w.views]] as const;
 return <View style={{gap:16,paddingHorizontal:14,paddingTop:16,paddingBottom:22}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:42}}>
    {searchOpen?<TextInput autoFocus placeholder={w.search} placeholderTextColor={theme.muted} value={query} onChangeText={setQuery} style={{backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:24,flex:1,paddingHorizontal:16,color:theme.text,minHeight:42}}/>:<Text style={{fontWeight:'700',fontSize:16,color:theme.text}}>{w.title}</Text>}
    <Pressable accessibilityRole="button" accessibilityLabel={w.search} onPress={()=>{setSearchOpen(x=>!x);if(searchOpen)setQuery('');}} style={{padding:10}}><Text style={{fontSize:19,color:theme.text}}>{searchOpen?'×':'⌕'}</Text></Pressable>
  </View>
  <View style={{flexDirection:'row',backgroundColor:theme.surface,borderRadius:14,paddingVertical:13}}>
    {counts.map(([value,label],i)=><View key={label} style={{flex:1,alignItems:'center',gap:4,borderRightColor:theme.border,borderRightWidth:i===3?0:1}}><View style={{height:32,width:32,backgroundColor:'#f2edff',borderRadius:18,justifyContent:'center',alignItems:'center'}}><Text style={{color:'#7248f5',fontSize:15}}>{['▤','✓','▧','◉'][i]}</Text></View><Text numberOfLines={1} style={{fontSize:10,color:theme.secondary}}>{label}</Text><Text style={{fontSize:17,fontWeight:'800',color:'#6840ef'}}>{shortCount(value)}</Text></View>)}
  </View>
  {source.error?<View style={{padding:12,borderRadius:12,backgroundColor:'#fff1f2'}}><Text style={{color:'#c63349'}}>{w.error}</Text><Pressable onPress={source.refresh}><Text style={{color:'#c63349',fontWeight:'800',paddingTop:8}}>{w.retry}</Text></Pressable></View>:null}
  {latest&&!source.loading?<Pressable accessibilityRole="button" onPress={()=>openAuthorManager(latest.id)} style={{flexDirection:'row',alignItems:'center',backgroundColor:theme.surface,borderRadius:14,borderWidth:1,borderColor:theme.border,padding:12,gap:12}}>
    <AuthorStoryCover story={latest} width={64} height={82}/>
    <View style={{flex:1,gap:5}}><Text style={{fontSize:10,fontWeight:'800',color:'#7951f4'}}>{w.continue}</Text><Text numberOfLines={1} style={{fontSize:15,color:theme.text,fontWeight:'800'}}>{latest.title}</Text><Text style={{fontSize:11,color:theme.secondary}}>Ep {latest.episodes} · {w.recently}</Text><Text style={{fontSize:10,color:theme.muted}}>{w.manage}</Text></View>
  </Pressable>:null}
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,alignItems:'center'}}>
    {types.map((v,i)=><Pressable key={v} onPress={()=>{setType(v);setVisible(10);}} accessibilityRole="button" accessibilityState={{selected:type===v}} style={{paddingHorizontal:17,paddingVertical:10,borderRadius:22,borderWidth:1,borderColor:type===v?'#7951f4':theme.border,backgroundColor:type===v?'#7951f4':theme.surface}}><Text style={{color:type===v?'#fff':theme.secondary,fontWeight:'500',fontSize:12}}>{[w.all,'Novel','Manga','Chat Story'][i]}</Text></Pressable>)}
    <Pressable onPress={()=>{setShowStatus(x=>!x);setShowSort(false);}} style={{paddingHorizontal:14,paddingVertical:10,borderRadius:22,backgroundColor:stage==='all'?theme.surface:'#7951f4',borderWidth:1,borderColor:theme.border}}><Text style={{fontSize:12,color:stage==='all'?theme.text:'#fff'}}>{w.filters} ⌄</Text></Pressable>
  </ScrollView>
  {showStatus?<View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{status.map(v=><Pressable key={v} onPress={()=>{setStage(v);setVisible(10);setShowStatus(false);}} style={{paddingHorizontal:14,paddingVertical:9,backgroundColor:stage===v?'#7951f4':theme.surface,borderRadius:20}}><Text style={{color:stage===v?'#fff':theme.secondary,fontSize:12}}>{v==='all'?w.all:v==='published'?w.published:v==='draft'?w.draft:'Scheduled'}</Text></Pressable>)}</View>:null}
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{fontSize:18,color:theme.text,fontWeight:'800'}}>{w.library}</Text><Pressable accessibilityRole="button" onPress={()=>setShowSort(x=>!x)}><Text style={{color:theme.secondary,fontSize:12}}>{sortLabels[language][sortOptions.indexOf(sort)]} ⌄</Text></Pressable></View>
  {showSort?<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{sortOptions.map((v,i)=><Pressable key={v} onPress={()=>{setSort(v);setVisible(10);setShowSort(false);}} style={{padding:9,backgroundColor:sort===v?'#7951f4':theme.surface,borderRadius:12}}><Text style={{fontSize:11,color:sort===v?'#fff':theme.secondary}}>{sortLabels[language][i]}</Text></Pressable>)}</View>:null}
  {source.loading&&source.items.length===0?<ActivityIndicator color={theme.icon}/>:rows.length===0?<View style={{backgroundColor:theme.surface,borderRadius:14,padding:35,alignItems:'center'}}><Text style={{color:theme.secondary,fontSize:14}}>{type!=='all'||stage!=='all'||query?w.noResults:w.noStories}</Text></View>:<View style={{flexDirection:'row',flexWrap:'wrap',columnGap:12,justifyContent:'space-between'}}>{rows.slice(0,visible).map(story=><AuthorStoryCard key={story.id} width={cardWidth} story={story} onOpen={s=>openAuthorManager(s.id)}/>)}</View>}
  {rows.length>visible?<Pressable onPress={()=>setVisible(n=>n+10)} style={{alignSelf:'center',borderRadius:22,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,paddingHorizontal:20,paddingVertical:12}}><Text style={{fontSize:12,color:theme.text,fontWeight:'700'}}>{w.load}</Text></Pressable>:null}
  <Pressable disabled={source.loading} onPress={source.refresh} style={{alignSelf:'center',padding:10,opacity:source.loading?0.4:1}}><Text style={{color:theme.secondary,fontSize:12}}>{w.retry}</Text></Pressable>
 </View>;
}
