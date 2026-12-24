/** Native counterpart of Web /discover/search.
 * The shared search route is reached from Reels and Discover only. Home/Manga/Chat
 * retain their original story search. Reader/PDF/post destinations not yet native
 * are shown as read-only results, never fake navigation buttons.
 */
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,TextInput,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAccount} from '../auth/AccountSession';
import {
 DISCOVER_SEARCH_SECTIONS,DISCOVER_SEARCH_TYPES,searchDiscover,
 type DiscoverSearchData,type DiscoverSearchItem,type DiscoverSearchSection,type DiscoverSearchType,
} from './discoverSearchApi';
import type {Language} from '../ui/theme';

const locale:Record<Language,{
 placeholder:string;all:string;readers:string;pages:string;stories:string;pdfs:string;posts:string;other_language_stories:string;
 idle:string;empty:string;error:string;retry:string;results:string;more:string;author:string;unavailable:string;
}>={
 km:{placeholder:'ស្វែងរកក្នុង Shadow...',all:'ទាំងអស់',readers:'អ្នកអាន',pages:'ទំព័រអ្នកនិពន្ធ',stories:'រឿង',pdfs:'សៀវភៅ PDF',posts:'ប្រកាស',other_language_stories:'រឿងជាភាសាផ្សេង',idle:'ស្វែងរកអ្នកអាន អ្នកនិពន្ធ រឿង PDF និងប្រកាស',empty:'រកមិនឃើញលទ្ធផល',error:'មិនអាចស្វែងរកបាន',retry:'សាកម្ដងទៀត',results:'លទ្ធផលស្វែងរក',more:'មើលទាំងអស់',author:'អ្នកនិពន្ធ',unavailable:'មិនទាន់មានទំព័រនេះក្នុង App'},
 en:{placeholder:'Search everything on Shadow...',all:'All',readers:'Readers',pages:'Pages',stories:'Stories',pdfs:'PDF Books',posts:'Posts',other_language_stories:'Stories in Other Languages',idle:'Find readers, author pages, stories, PDF books and posts',empty:'No results found',error:'Search failed',retry:'Try again',results:'Search results',more:'See all',author:'Author',unavailable:'This detail page is not yet available in the App'},
 zh:{placeholder:'搜索 Shadow 上的所有内容...',all:'全部',readers:'读者',pages:'作者主页',stories:'故事',pdfs:'PDF 书籍',posts:'帖子',other_language_stories:'其他语言的故事',idle:'查找读者、作者主页、故事、PDF 和帖子',empty:'没有搜索结果',error:'搜索失败',retry:'重试',results:'搜索结果',more:'查看全部',author:'作者',unavailable:'此详情页尚未在 App 中提供'},
 ja:{placeholder:'Shadow 全体を検索...',all:'すべて',readers:'読者',pages:'作者ページ',stories:'作品',pdfs:'PDF 本',posts:'投稿',other_language_stories:'他の言語の作品',idle:'読者・作者・作品・PDF・投稿を検索',empty:'結果がありません',error:'検索に失敗しました',retry:'再試行',results:'検索結果',more:'すべて見る',author:'作者',unavailable:'この詳細ページはアプリで未対応です'},
 ko:{placeholder:'Shadow 전체 검색...',all:'전체',readers:'독자',pages:'작가 페이지',stories:'스토리',pdfs:'PDF 도서',posts:'게시물',other_language_stories:'다른 언어 스토리',idle:'독자, 작가, 스토리, PDF 및 게시물 검색',empty:'검색 결과가 없습니다',error:'검색 실패',retry:'다시 시도',results:'검색 결과',more:'모두 보기',author:'작가',unavailable:'아직 앱에서 지원하지 않는 상세 페이지입니다'},
};
const sectionTab:Record<DiscoverSearchSection,DiscoverSearchType>={readers:'readers',pages:'pages',stories:'stories',pdfs:'pdfs',posts:'posts',other_language_stories:'stories'};
export function DiscoverSearchScreen(){
 const {theme,language,storyLanguage}=useAppState();
 const {openStory,openPublicAuthor}=useNavigation();const {account}=useAccount();const w=locale[language];
 const [term,setTerm]=useState(''),[settled,setSettled]=useState('');
 const [tab,setTab]=useState<DiscoverSearchType>('all');
 const [result,setResult]=useState<DiscoverSearchData|null>(null);
 const [busy,setBusy]=useState(false),[failed,setFailed]=useState(false),[revision,setRevision]=useState(0);
 const searchRef=useRef<React.ElementRef<typeof TextInput>>(null);
 useEffect(()=>{const timer=setTimeout(()=>setSettled(term.trim()),420);return()=>clearTimeout(timer);},[term]);
 useEffect(()=>{
  const query=settled.trim();
  if(!query){setResult(null);setBusy(false);setFailed(false);return;}
  const controller=new AbortController();setBusy(true);setFailed(false);setResult(null);
  void searchDiscover(query,tab,storyLanguage,account,controller.signal)
   .then(data=>{if(!controller.signal.aborted)setResult(data);})
   .catch(()=>{if(!controller.signal.aborted)setFailed(true);})
   .finally(()=>{if(!controller.signal.aborted)setBusy(false);});
  return()=>controller.abort();
 },[settled,tab,storyLanguage,account?.accountId,account?.token,revision]);
 const order=useMemo<DiscoverSearchSection[]>(()=>tab==='all'?[...DISCOVER_SEARCH_SECTIONS]:tab==='stories'?['stories','other_language_stories']:[tab],[tab]);
 const total=result?order.reduce((sum,section)=>sum+result.sections[section].length,0):0;
 function retry(){setRevision(n=>n+1);}
 function openItem(item:DiscoverSearchItem){
  if(item.searchType==='story'){openStory(item.id);return;}
  if(item.searchType==='page'&&item.username){openPublicAuthor(item.username);}
 }
 function itemView(item:DiscoverSearchItem){
  const navigable=item.searchType==='story'||(item.searchType==='page'&&Boolean(item.username));
  const subtitle=item.searchType==='page'?`${w.author} · ${item.followers.toLocaleString()}`:
   item.searchType==='story'?`${item.owner||w.author} · ${item.views.toLocaleString()} · ${item.episodes} EP`:
   item.searchType==='pdf'?item.owner||'PDF':item.searchType==='reader'?(item.username?`@${item.username}`:'Reader'):
   item.postSource==='author'?w.author:'Post';
  const contents=<>
   <View style={{width:item.searchType==='story'||item.searchType==='pdf'?62:54,height:item.searchType==='story'||item.searchType==='pdf'?90:54,borderRadius:8,overflow:'hidden',backgroundColor:theme.soft,alignItems:'center',justifyContent:'center'}}>
    {item.image?<Image source={{uri:item.image}} resizeMode="cover" style={{width:'100%',height:'100%'}}/>:<Text style={{color:theme.secondary,fontSize:23}}>◈</Text>}
   </View>
   <View style={{flex:1,gap:5,justifyContent:'center'}}>
    <Text numberOfLines={2} style={{fontSize:14,color:theme.text,fontWeight:'700'}}>{item.title}</Text>
    <Text numberOfLines={1} style={{fontSize:12,color:theme.secondary}}>{subtitle}</Text>
    {item.description&&item.searchType!=='post'?<Text numberOfLines={2} style={{fontSize:11,color:theme.muted}}>{item.description}</Text>:null}
   </View>
   {navigable?<Text style={{color:theme.secondary,fontSize:18}}>{'>'}</Text>:null}
  </>;
  return navigable?<Pressable key={`${item.searchType}:${item.id}`} accessibilityRole="button" onPress={()=>openItem(item)} style={{flexDirection:'row',alignItems:'center',gap:12,minHeight:70,paddingVertical:9,borderBottomWidth:1,borderBottomColor:theme.border}}>{contents}</Pressable>:<View key={`${item.searchType}:${item.id}`} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:9,borderBottomWidth:1,borderBottomColor:theme.border}}>{contents}</View>;
 }
 return <View style={{flex:1,backgroundColor:theme.page}}>
  <View style={{paddingHorizontal:12,paddingTop:12,paddingBottom:8,backgroundColor:theme.surface}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
    <TextInput ref={searchRef} value={term} onChangeText={setTerm} returnKeyType="search" onSubmitEditing={()=>{setSettled(term.trim());searchRef.current?.blur();}} accessibilityLabel={w.placeholder} placeholder={w.placeholder} placeholderTextColor={theme.secondary} autoCapitalize="none" autoCorrect={false} maxLength={120} style={{flex:1,height:46,borderRadius:10,paddingHorizontal:14,backgroundColor:theme.soft,color:theme.text,fontSize:14}}/>
    {!!term?<Pressable accessibilityRole="button" accessibilityLabel="Clear" onPress={()=>setTerm('')} style={{padding:9}}><Text style={{fontSize:21,color:theme.text}}>×</Text></Pressable>:null}
   </View>
  </View>
  <View style={{backgroundColor:theme.surface,borderBottomWidth:1,borderBottomColor:theme.border}}>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:12,gap:20}} keyboardShouldPersistTaps="handled">
    {DISCOVER_SEARCH_TYPES.map(type=><Pressable key={type} accessibilityRole="tab" accessibilityState={{selected:type===tab}} onPress={()=>setTab(type)} style={{paddingVertical:12,borderBottomWidth:type===tab?2:0,borderColor:theme.text}}><Text style={{color:type===tab?theme.text:theme.muted,fontSize:13,fontWeight:type===tab?'700':'500'}}>{w[type]}</Text></Pressable>)}
   </ScrollView>
  </View>
  <ScrollView style={{flex:1}} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,paddingBottom:75,gap:19}}>
   {!settled?<Text style={{color:theme.muted,textAlign:'center',paddingVertical:28}}>{w.idle}</Text>:busy?<View style={{paddingVertical:30}}><ActivityIndicator color={theme.icon}/></View>:failed?<View style={{alignItems:'center',gap:16,paddingVertical:28}}><Text style={{color:theme.danger}}>{w.error}</Text><Pressable accessibilityRole="button" onPress={retry} style={{padding:12}}><Text style={{color:theme.link,fontWeight:'700'}}>{w.retry}</Text></Pressable></View>:total===0?<Text style={{color:theme.muted,textAlign:'center',paddingVertical:28}}>{w.empty}</Text>:
    order.filter(section=>Boolean(result?.sections[section].length)).map(section=><View key={section} style={{gap:6}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
       <Text style={{color:theme.text,fontWeight:'800',fontSize:16}}>{w[section]}</Text>
       {tab==='all'?<Pressable accessibilityRole="button" onPress={()=>setTab(sectionTab[section])} style={{minHeight:32,justifyContent:'center'}}><Text style={{fontSize:12,color:theme.link}}>{w.more}</Text></Pressable>:null}
      </View>
      {result?.sections[section].map(itemView)}
    </View>)}
  </ScrollView>
 </View>;
}
