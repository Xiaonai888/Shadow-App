/** Discover entry: preserve existing bounded public story shelves and add a
 * logged-in Reader/Author Post timeline matching Web DiscoverPage's feed sources.
 * Promotion, reactions and post composer remain separate parity work.
 */
import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {fetchDiscoverShelf,type DiscoverBook,type DiscoverShelf} from './discoverStoriesApi';
import {DiscoverPostsSection} from './DiscoverPostsSection';
const copy={
 km:{title:'ស្វែងរក',search:'ស្វែងរកលើ Shadow',trending:'រឿងកំពុងពេញនិយម',updated:'រឿងទើបអាប់ដេត',completed:'រឿងបានបញ្ចប់',empty:'មិនទាន់មានរឿង',retry:'សាកម្ដងទៀត',error:'មិនអាចទាញរឿងបាន',see:'មើលរឿង',reads:'ការអាន',ep:'ភាគ',more:'ស្វែងរករឿងបន្ថែម',preview:'Story, Promotion និងមុខងារ Post ផ្សេងទៀតនឹងបន្ថែមជាដំណាក់កាល'},
 en:{title:'Discover',search:'Search Shadow',trending:'Trending Stories',updated:'New & Updated',completed:'Completed Stories',empty:'No stories yet',retry:'Try again',error:'Unable to load stories',see:'View story',reads:'reads',ep:'EP',more:'Explore more stories',preview:'Stories, promotions and further post features are coming in later batches'},
 zh:{title:'发现',search:'搜索 Shadow',trending:'热门作品',updated:'最新更新',completed:'已完结',empty:'暂无作品',retry:'重试',error:'加载失败',see:'查看作品',reads:'阅读',ep:'话',more:'探索更多作品',preview:'快拍、推广和其他帖子功能将在后续更新'},
 ja:{title:'見つける',search:'Shadow を検索',trending:'人気作品',updated:'新着・更新',completed:'完結作品',empty:'作品なし',retry:'再試行',error:'読み込み失敗',see:'作品を見る',reads:'閲覧',ep:'話',more:'作品を探す',preview:'ストーリー・プロモーション・追加の投稿機能は順次対応'},
 ko:{title:'발견',search:'Shadow 검색',trending:'인기 작품',updated:'신규 및 업데이트',completed:'완결 작품',empty:'작품 없음',retry:'다시 시도',error:'불러오기 실패',see:'작품 보기',reads:'조회',ep:'회차',more:'더 많은 작품',preview:'스토리, 프로모션 및 추가 게시물 기능은 다음 업데이트 예정'},
};
const shelves:DiscoverShelf[]=['trending','updated','completed'];
type Result={items:DiscoverBook[];loading:boolean;error:boolean};
function Shelf({kind,active}:{kind:DiscoverShelf;active:boolean}){
 const {theme,storyLanguage,language}=useAppState();const {openStory}=useNavigation();const w=copy[language];
 const [data,setData]=useState<Result>({items:[],loading:true,error:false});const [revision,setRevision]=useState(0);const last=useRef(0);const force=useRef(false);
 useEffect(()=>{if(!active)return;const controller=new AbortController();const reload=force.current;force.current=false;setData({items:[],loading:true,error:false});
  fetchDiscoverShelf(kind,storyLanguage,controller.signal,reload).then(items=>{if(!controller.signal.aborted)setData({items,loading:false,error:false});},()=>{if(!controller.signal.aborted)setData({items:[],loading:false,error:true});});
  return()=>controller.abort();
 },[kind,storyLanguage,active,revision]);
 function retry(){if(Date.now()-last.current<30000)return;last.current=Date.now();force.current=true;setRevision(v=>v+1);}
 return <View style={{gap:12}}><Text style={{fontSize:17,fontWeight:'800',color:theme.text}}>{w[kind]}</Text>
  {data.loading?<ActivityIndicator color={theme.icon}/>:data.error?<Pressable accessibilityRole="button" onPress={retry} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:theme.danger}}>{w.error} · {w.retry}</Text></Pressable>:data.items.length===0?<Text style={{fontSize:12,color:theme.muted}}>{w.empty}</Text>:
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12,paddingRight:16}}>
   {data.items.map((item,index)=><Pressable key={item.id} onPress={()=>openStory(item.id)} accessibilityRole="button" accessibilityLabel={`${w.see}: ${item.title}`} style={{width:108,gap:6}}>
    <View style={{width:108,height:162,backgroundColor:theme.soft,borderRadius:9,overflow:'hidden'}}>
     {item.cover?<Image source={{uri:item.cover}} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<View style={{flex:1,alignItems:'center',justifyContent:'center',padding:8}}><Text numberOfLines={3} style={{fontSize:12,fontWeight:'800',color:theme.secondary,textAlign:'center'}}>{item.title}</Text></View>}
     {kind==='trending'?<View style={{position:'absolute',right:5,top:0,backgroundColor:index<3?['#FF3B30','#FF8C00','#FFD400'][index]:'#8A2BE2',width:23,height:27,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:11,color:index===2?'#111827':'#fff',fontWeight:'800'}}>{index+1}</Text></View>:null}
    </View><Text numberOfLines={2} style={{fontSize:12,color:theme.text,fontWeight:'700'}}>{item.title}</Text><Text numberOfLines={1} style={{fontSize:10,color:theme.secondary}}>{kind==='updated'?item.author:`${item.views.toLocaleString()} ${w.reads}`}</Text>
   </Pressable>)}
  </ScrollView>}
 </View>;
}
export function DiscoverScreen({active}:{active:boolean}){
 const {theme,language}=useAppState();const {open}=useNavigation();const w=copy[language];
 return <View style={{flex:1,backgroundColor:theme.page}}><View style={{height:54,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,backgroundColor:theme.surface,borderBottomWidth:1,borderColor:theme.border}}><Text style={{fontSize:17,fontWeight:'700',color:theme.text}}>{w.title}</Text><Pressable onPress={()=>open('search')} accessibilityRole="button" accessibilityLabel={w.search} style={{padding:10}}><Text style={{fontSize:23,color:theme.text}}>⌕</Text></Pressable></View>
  <ScrollView style={{flex:1}} contentContainerStyle={{padding:16,gap:25,paddingBottom:100}}>
   {shelves.map(kind=><Shelf key={kind} kind={kind} active={active}/>)}
   <DiscoverPostsSection active={active}/>
   <Pressable accessibilityRole="button" onPress={()=>open('search')} style={{padding:14,alignItems:'center',borderColor:theme.border,borderWidth:1,backgroundColor:theme.surface,borderRadius:12}}><Text style={{color:theme.link,fontSize:13,fontWeight:'700'}}>{w.more}</Text></Pressable>
   <Text style={{color:theme.muted,fontSize:11,lineHeight:17,textAlign:'center'}}>{w.preview}</Text>
  </ScrollView>
 </View>;
}
