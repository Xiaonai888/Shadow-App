/**
 * Native read-only author Story Manager.
 * Source: Shadow-App main/src/author/AuthorStoryManagerScreen.tsx and
 * Web-React-2 main/src/pages/Author/StoryManagerPage.jsx (2026-12-24).
 * Preserve existing owner-scoped endpoints, 2min cache, refresh throttle,
 * abort/session lease, and auth-bound parsing. Mutations are not enabled.
 */
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,ScrollView,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {validId} from '../story/storyTypes';
import type {Language} from '../ui/theme';
import {AuthorManagerHeader} from './AuthorManagerHeader';
import {AuthorManagerOverview} from './AuthorManagerOverview';
import {AuthorManagerTabs,type ManagerTab} from './AuthorManagerTabs';
import {AuthorManagerEpisodeList,type ManagerListLabels} from './AuthorManagerEpisodeList';

const ROOT='https://shadow-backend-kucw.onrender.com/api/stories/';
const TTL_MS=120000;
export type ManagerStory={id:string;title:string;cover:string;type:string;status:string;updated:string};
export type ManagerEpisode={id:string;number:number;title:string;status:string;views:number;likes:number;comments:number;words:number;pages:number;earnings:number;scheduled:string;published:string;updated:string;free:boolean;adult:boolean};
export type DeletedEpisode={id:string;number:number;title:string;expires:string;days:number};
type ManagerBundle={story:ManagerStory;episodes:ManagerEpisode[];deleted:DeletedEpisode[]};
type ScreenState={scope:string;loading:boolean;error:boolean;data:ManagerBundle|null};
const cache=new Map<string,{expires:number;data:ManagerBundle}>();
registerPrivateCleanup(()=>cache.clear());

type Labels=ManagerListLabels&{title:string;back:string;refresh:string;published:string;draft:string;deleted:string;episodes:string;updated:string;loading:string;error:string;noAccount:string;readOnly:string};
const en:Labels={title:'Story Manager',back:'Go back',refresh:'Refresh',published:'Published',draft:'Drafts',deleted:'Deleted',episodes:'Episodes',updated:'Updated',loading:'Loading Story Manager',error:'Unable to load Story Manager',noAccount:'Sign in to view this page',readOnly:'Editing, publishing, deleting and restoring are only available on Web.',empty:'No episodes in this section',views:'Views',likes:'Likes',comments:'Comments',words:'Words',pages:'Pages',earnings:'Earnings',free:'Free',adult:'18+',scheduled:'Scheduled',previous:'Previous',next:'Next',page:'Page',total:'Total',perPage:'Per page',daysLeft:'Days left',restoreBy:'Restore before'};
const km:Labels={...en,title:'គ្រប់គ្រងរឿង',back:'ត្រឡប់ក្រោយ',refresh:'ផ្ទុកឡើងវិញ',published:'បានផ្សាយ',draft:'ព្រាង',deleted:'បានលុប',episodes:'ភាគ',updated:'កែចុងក្រោយ',loading:'កំពុងផ្ទុកទិន្នន័យ',error:'មិនអាចផ្ទុកទិន្នន័យបាន',noAccount:'សូមចូលគណនីដើម្បីមើលទំព័រនេះ',readOnly:'ការកែ បោះពុម្ព លុប និងស្ដារភាគ អាចធ្វើនៅលើ Web ប៉ុណ្ណោះ',empty:'មិនមានភាគក្នុងផ្នែកនេះ',views:'មើល',likes:'ចូលចិត្ត',comments:'មតិ',words:'ពាក្យ',pages:'ទំព័រ',earnings:'ចំណូល',free:'ឥតគិតថ្លៃ',scheduled:'បានកំណត់ពេល',previous:'មុន',next:'បន្ទាប់',page:'ទំព័រ',total:'សរុប',perPage:'ក្នុងមួយទំព័រ',daysLeft:'ថ្ងៃនៅសល់',restoreBy:'ស្ដារមុន'};
const zh:Labels={...en,title:'作品管理',back:'返回',refresh:'刷新',published:'已发布',draft:'草稿',deleted:'已删除',episodes:'章节',updated:'更新',loading:'正在加载',error:'加载失败',noAccount:'请登录',readOnly:'编辑、发布、删除和恢复仅在网页版提供',empty:'此分类没有章节',views:'浏览',likes:'点赞',comments:'评论',words:'字数',pages:'页数',earnings:'收益',free:'免费',scheduled:'已安排',previous:'上一页',next:'下一页',page:'页',total:'总计',perPage:'每页',daysLeft:'剩余天数',restoreBy:'恢复期限'};
const ja:Labels={...en,title:'作品管理',back:'戻る',refresh:'更新',published:'公開済み',draft:'下書き',deleted:'削除済み',episodes:'話',updated:'更新',loading:'読み込み中',error:'読み込み失敗',noAccount:'ログインしてください',readOnly:'編集・公開・削除・復元はWeb版のみ対応',empty:'この分類に話はありません',views:'閲覧数',likes:'いいね',comments:'コメント',words:'文字数',pages:'ページ',earnings:'収益',free:'無料',scheduled:'予約済み',previous:'前へ',next:'次へ',page:'ページ',total:'合計',perPage:'件数',daysLeft:'残り日数',restoreBy:'復元期限'};
const ko:Labels={...en,title:'작품 관리',back:'뒤로',refresh:'새로고침',published:'게시됨',draft:'초안',deleted:'삭제됨',episodes:'회차',updated:'수정됨',loading:'불러오는 중',error:'불러오기 실패',noAccount:'로그인하세요',readOnly:'편집·게시·삭제·복구는 웹에서만 지원됩니다',empty:'이 분류에 회차가 없습니다',views:'조회수',likes:'좋아요',comments:'댓글',words:'단어',pages:'페이지',earnings:'수익',free:'무료',scheduled:'예약됨',previous:'이전',next:'다음',page:'페이지',total:'합계',perPage:'페이지당',daysLeft:'남은 일수',restoreBy:'복구 기한'};
const dictionary:Record<Language,Labels>={km,en,zh,ja,ko};
function record(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('INVALID_MANAGER_RESPONSE');return v as Record<string,unknown>;}
function str(v:unknown,max=240){return typeof v==='string'?v.trim().slice(0,max):'';}
function count(v:unknown){const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)):0;}
function money(v:unknown){const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(n,1e12):0;}
function safeImage(v:unknown){const s=str(v,2048);return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(s)?s:'';}
function parseManager(storyResponse:unknown,episodeResponse:unknown,storyId:string):ManagerBundle{
 const s=record(storyResponse),e=record(episodeResponse);
 if(s.ok!==true||e.ok!==true)throw Error('MANAGER_RESPONSE_FAILED');
 const story=record(s.story);
 if(story.id!==storyId||!Array.isArray(e.episodes)||!Array.isArray(e.deleted_episodes))throw Error('MANAGER_RESPONSE_MISMATCH');
 const episodes:ManagerEpisode[]=[];const seen=new Set<string>();
 for(const raw of e.episodes){const x=record(raw);if(!validId(x.id)||x.story_id!==storyId||seen.has(x.id as string))continue;seen.add(x.id as string);
  episodes.push({id:x.id as string,number:count(x.episode_number),title:str(x.title),status:str(x.status,40).toLowerCase(),views:count(x.total_views),likes:count(x.total_likes),comments:count(x.total_comments),words:count(x.word_count),pages:count(x.page_count),earnings:money(x.total_earnings_usd),scheduled:str(x.scheduled_at,80),published:str(x.published_at,80),updated:str(x.updated_at,80),free:x.is_free_published===true,adult:x.is_adult===true});}
 episodes.sort((a,b)=>a.number-b.number);
 const deleted:DeletedEpisode[]=[];
 for(const raw of e.deleted_episodes){const x=record(raw);if(!validId(x.id)||x.story_id!==storyId||seen.has(x.id as string))continue;seen.add(x.id as string);deleted.push({id:x.id as string,number:count(x.episode_number),title:str(x.title),expires:str(x.delete_expires_at,80),days:count(x.days_left)});}
 return {story:{id:storyId,title:str(story.title),cover:safeImage(story.cover_url),type:str(story.story_type,30),status:str(story.status,40),updated:str(story.updated_at,80)},episodes,deleted};
}
async function fetchManager(account:Account,storyId:string,signal:AbortSignal,force:boolean):Promise<ManagerBundle>{
 if(!validId(storyId)||!account.accountId||!account.token)throw Error('INVALID_MANAGER_SESSION');
 const scope=`${account.accountId}:${account.token}:${storyId}`;
 const hit=cache.get(scope);if(!force&&hit&&hit.expires>Date.now())return hit.data;
 const lease=sessionRequest(signal,20000);
 try{
  lease.assertCurrent();
  const url=ROOT+encodeURIComponent(storyId);
  const headers={Authorization:`Bearer ${account.token}`,Accept:'application/json'};
  const [storyResponse,episodeResponse]=await Promise.all([
   fetch(url,{headers,credentials:'omit',signal:lease.signal}),
   fetch(url+'/manager-episodes',{headers,credentials:'omit',signal:lease.signal})
  ]);
  lease.assertCurrent();
  if(!storyResponse.ok||!episodeResponse.ok)throw Error(`MANAGER_HTTP_${!storyResponse.ok?storyResponse.status:episodeResponse.status}`);
  const [story,episodes]:[unknown,unknown]=await Promise.all([storyResponse.json(),episodeResponse.json()]);
  lease.assertCurrent();const data=parseManager(story,episodes,storyId);lease.assertCurrent();
  cache.delete(scope);cache.set(scope,{expires:Date.now()+TTL_MS,data});
  while(cache.size>6){const oldest=cache.keys().next().value;if(!oldest)break;cache.delete(oldest);}
  return data;
 }finally{lease.dispose();}
}
export function AuthorStoryManagerScreen({account,storyId}:{account:Account|null;storyId:string}){
 const {language,theme}=useAppState();const w=dictionary[language];const {back}=useNavigation();
 const scope=account?`${account.accountId}:${account.token}:${storyId}`:'';
 const [state,setState]=useState<ScreenState>({scope:'',loading:true,error:false,data:null});
 const [revision,setRevision]=useState(0);const force=useRef(false);const lastRefresh=useRef(0);
 const [tab,setTab]=useState<ManagerTab>('published');const [page,setPage]=useState(1);const [pageSize,setPageSize]=useState(20);
 useEffect(()=>{
  if(!account){setState({scope:'',loading:false,error:false,data:null});return;}
  const controller=new AbortController(),forced=force.current;force.current=false;
  setState(old=>({scope,loading:true,error:false,data:old.scope===scope?old.data:null}));
  fetchManager(account,storyId,controller.signal,forced).then(data=>{if(!controller.signal.aborted)setState({scope,loading:false,error:false,data});}).catch(()=>{if(!controller.signal.aborted)setState(old=>({scope,loading:false,error:true,data:old.scope===scope?old.data:null}));});
  return()=>controller.abort();
 },[scope,revision]);
 const current=state.scope===scope?state:{scope,loading:true,error:false,data:null};
 const data=account?current.data:null;
 const published=useMemo(()=>data?.episodes.filter(e=>e.status==='published')||[],[data]);
 const drafts=useMemo(()=>{const rows=data?.episodes.filter(e=>e.status!=='published')||[];return [...rows].sort((a,b)=>{const scheduledA=a.status==='scheduled'&&!!a.scheduled,scheduledB=b.status==='scheduled'&&!!b.scheduled;if(scheduledA!==scheduledB)return scheduledA?-1:1;if(scheduledA&&scheduledB)return Date.parse(a.scheduled)-Date.parse(b.scheduled);return (Date.parse(b.updated)||0)-(Date.parse(a.updated)||0);});},[data]);
 const deleted=useMemo(()=>data?.deleted.filter(e=>Date.parse(e.expires)>Date.now())||[],[data]);
 const actualTab=tab==='deleted'&&!deleted.length?'published':tab;
 const entries=actualTab==='published'?published:actualTab==='draft'?drafts:deleted;
 function refresh(){if(current.loading||!account||Date.now()-lastRefresh.current<30000)return;lastRefresh.current=Date.now();force.current=true;setRevision(v=>v+1);}
 return <View style={{flex:1,backgroundColor:theme.page}}>
  <AuthorManagerHeader title={w.title} backLabel={w.back} refreshLabel={w.refresh} busy={current.loading||!account} onBack={back} onRefresh={refresh}/>
  {!account?<View style={{padding:24}}><Text style={{color:theme.secondary}}>{w.noAccount}</Text></View>:<ScrollView contentContainerStyle={{paddingBottom:44}}>
   {data?<AuthorManagerOverview story={data.story} episodes={data.episodes.length} published={published.length} drafts={drafts.length} updatedLabel={w.updated} episodeLabel={w.episodes}/>:null}
   {current.loading?<View style={{padding:22,alignItems:'center'}}><ActivityIndicator color={theme.icon}/><Text style={{color:theme.secondary,marginTop:8}}>{w.loading}</Text></View>:null}
   {current.error?<View style={{padding:18,margin:14,borderRadius:12,backgroundColor:theme.surface}}><Text accessibilityRole="alert" style={{color:theme.danger}}>{w.error}</Text><Text style={{color:theme.secondary,marginTop:8}}>{w.refresh} ↻</Text></View>:null}
   {data?<>
    <AuthorManagerTabs value={actualTab} items={[{id:'published',label:w.published,count:published.length},{id:'draft',label:w.draft,count:drafts.length},...(deleted.length?[{id:'deleted' as const,label:w.deleted,count:deleted.length}]:[])]} onChange={next=>{setTab(next);setPage(1);}}/>
    <AuthorManagerEpisodeList tab={actualTab} entries={entries} page={page} pageSize={pageSize} onPage={setPage} onSize={setPageSize} storyType={data.story.type} labels={w}/>
    <Text style={{marginHorizontal:20,marginVertical:18,textAlign:'center',fontSize:11,lineHeight:19,color:theme.muted}}>{w.readOnly}</Text>
   </>:null}
  </ScrollView>}
 </View>;
}
