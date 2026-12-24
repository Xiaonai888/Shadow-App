/**
 * Native owner-only Story Manager, read-only first stage.
 * Web: src/pages/Author/StoryManagerPage.jsx
 * Backend: GET /api/stories/:storyId and GET /api/stories/:storyId/manager-episodes
 * Editing, publishing, delete and restore controls are intentionally absent until
 * their complete backend mutation and invalidation flows are reviewed.
 */
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, Image, Pressable, ScrollView, Text, View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {validId} from '../story/storyTypes';
import type {Language} from '../ui/theme';

const ROOT = 'https://shadow-backend-kucw.onrender.com/api/stories/';
const TTL_MS = 2 * 60 * 1000;
const LIMIT = 20;
type Tab = 'published'|'draft'|'deleted';
export type ManagerStory = {id:string;title:string;cover:string;type:string;status:string;updated:string};
export type ManagerEpisode = {
  id:string;number:number;title:string;status:string;views:number;likes:number;
  comments:number;words:number;pages:number;earnings:number;scheduled:string;
  published:string;updated:string;free:boolean;adult:boolean;
};
export type DeletedEpisode = {id:string;number:number;title:string;expires:string;days:number};
type ManagerBundle = {story:ManagerStory;episodes:ManagerEpisode[];deleted:DeletedEpisode[]};
type State = {scope:string;loading:boolean;error:boolean;data:ManagerBundle|null};
let cache = new Map<string,{expires:number;data:ManagerBundle}>();
registerPrivateCleanup(()=>cache.clear());
const dictionary:Record<Language,{
  title:string;back:string;published:string;draft:string;deleted:string;
  episodes:string;words:string;pages:string;views:string;likes:string;comments:string;
  earnings:string;empty:string;loading:string;error:string;refresh:string;
  next:string;previous:string;page:string;total:string;free:string;adult:string;
  scheduled:string;updated:string;expired:string;noAccount:string;readOnly:string;
}> = {
  km:{title:'គ្រប់គ្រងរឿង',back:'ត្រឡប់ក្រោយ',published:'បានបោះពុម្ព',draft:'ព្រាង',deleted:'បានលុប',episodes:'ភាគ',words:'ពាក្យ',pages:'ទំព័រ',views:'មើល',likes:'ចូលចិត្ត',comments:'មតិ',earnings:'ចំណូល',empty:'មិនមានភាគក្នុងផ្នែកនេះ',loading:'កំពុងផ្ទុកទិន្នន័យ',error:'មិនអាចផ្ទុកទិន្នន័យបាន',refresh:'ផ្ទុកឡើងវិញ',next:'បន្ទាប់',previous:'មុន',page:'ទំព័រ',total:'សរុប',free:'ឥតគិតថ្លៃ',adult:'18+',scheduled:'បានកំណត់ពេល',updated:'កែចុងក្រោយ',expired:'ផុតកំណត់ស្ដារ',noAccount:'សូមចូលគណនីដើម្បីមើលទំព័រនេះ',readOnly:'ការកែសម្រួល បោះពុម្ព និងស្ដារភាគ នឹងបន្ថែមក្នុងជំហានបន្ទាប់'},
  en:{title:'Story Manager',back:'Go back',published:'Published',draft:'Drafts',deleted:'Deleted',episodes:'Episodes',words:'Words',pages:'Pages',views:'Views',likes:'Likes',comments:'Comments',earnings:'Earnings',empty:'No episodes in this section',loading:'Loading Story Manager',error:'Unable to load Story Manager',refresh:'Refresh',next:'Next',previous:'Previous',page:'Page',total:'Total',free:'Free',adult:'18+',scheduled:'Scheduled',updated:'Updated',expired:'Restore period expired',noAccount:'Sign in to view this page',readOnly:'Editing, publishing and restoring episodes will be added in a later batch'},
  zh:{title:'作品管理',back:'返回',published:'已发布',draft:'草稿',deleted:'已删除',episodes:'章节',words:'字数',pages:'页数',views:'浏览',likes:'点赞',comments:'评论',earnings:'收益',empty:'此分类没有章节',loading:'正在加载',error:'加载失败',refresh:'刷新',next:'下一页',previous:'上一页',page:'页',total:'总计',free:'免费',adult:'18+',scheduled:'已安排',updated:'更新',expired:'恢复期限已过',noAccount:'请登录',readOnly:'编辑、发布和恢复将在后续版本提供'},
  ja:{title:'作品管理',back:'戻る',published:'公開済み',draft:'下書き',deleted:'削除済み',episodes:'話',words:'文字数',pages:'ページ',views:'閲覧',likes:'いいね',comments:'コメント',earnings:'収益',empty:'この分類に話はありません',loading:'読み込み中',error:'読み込み失敗',refresh:'更新',next:'次へ',previous:'前へ',page:'ページ',total:'合計',free:'無料',adult:'18+',scheduled:'予約済み',updated:'更新',expired:'復元期限切れ',noAccount:'ログインしてください',readOnly:'編集・公開・復元機能は後続の更新で追加します'},
  ko:{title:'작품 관리',back:'뒤로',published:'게시됨',draft:'초안',deleted:'삭제됨',episodes:'회차',words:'단어',pages:'페이지',views:'조회',likes:'좋아요',comments:'댓글',earnings:'수익',empty:'이 분류에 회차가 없습니다',loading:'불러오는 중',error:'불러오기 실패',refresh:'새로고침',next:'다음',previous:'이전',page:'페이지',total:'합계',free:'무료',adult:'18+',scheduled:'예약됨',updated:'수정됨',expired:'복원 기간 만료',noAccount:'로그인하세요',readOnly:'편집, 게시, 복원은 다음 업데이트에서 지원됩니다'},
};
function record(value:unknown):Record<string,unknown>{
  if(!value||typeof value!=='object'||Array.isArray(value)) throw Error('INVALID_MANAGER_RESPONSE');
  return value as Record<string,unknown>;
}
function str(value:unknown,max=240){return typeof value==='string'?value.trim().slice(0,max):'';}
function count(value:unknown){const n=Number(value);return Number.isFinite(n)&&n>=0?Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)):0;}
function money(value:unknown){const n=Number(value);return Number.isFinite(n)&&n>=0?Math.min(n,1e12):0;}
function safeImage(value:unknown){const v=str(value,2048);return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(v)?v:'';}
function parseManager(storyResponse:unknown,episodeResponse:unknown,storyId:string):ManagerBundle{
  const s=record(storyResponse),e=record(episodeResponse);
  if(s.ok!==true||e.ok!==true)throw Error('MANAGER_RESPONSE_FAILED');
  const story=record(s.story);
  if(story.id!==storyId||!Array.isArray(e.episodes)||!Array.isArray(e.deleted_episodes))throw Error('MANAGER_RESPONSE_MISMATCH');
  const episodes:ManagerEpisode[]=[];
  const seen=new Set<string>();
  for(const raw of e.episodes){
    const x=record(raw);if(!validId(x.id)||x.story_id!==storyId||seen.has(x.id))continue;
    seen.add(x.id);
    episodes.push({id:x.id,number:count(x.episode_number),title:str(x.title),status:str(x.status,40).toLowerCase(),views:count(x.total_views),likes:count(x.total_likes),comments:count(x.total_comments),words:count(x.word_count),pages:count(x.page_count),earnings:money(x.total_earnings_usd),scheduled:str(x.scheduled_at,80),published:str(x.published_at,80),updated:str(x.updated_at,80),free:x.is_free_published===true,adult:x.is_adult===true});
  }
  episodes.sort((a,b)=>a.number-b.number);
  const deleted:DeletedEpisode[]=[];
  for(const raw of e.deleted_episodes){
    const x=record(raw);if(!validId(x.id)||x.story_id!==storyId||seen.has(x.id))continue;
    seen.add(x.id);
    deleted.push({id:x.id,number:count(x.episode_number),title:str(x.title),expires:str(x.delete_expires_at,80),days:count(x.days_left)});
  }
  return {story:{id:storyId,title:str(story.title),cover:safeImage(story.cover_url),type:str(story.story_type,30),status:str(story.status,40),updated:str(story.updated_at,80)},episodes,deleted};
}
async function fetchManager(account:Account,storyId:string,signal:AbortSignal,force:boolean):Promise<ManagerBundle>{
  if(!validId(storyId)||!account.accountId||!account.token)throw Error('INVALID_MANAGER_SESSION');
  const scope=`${account.accountId}:${account.token}:${storyId}`;
  const hit=cache.get(scope);
  if(!force&&hit&&hit.expires>Date.now())return hit.data;
  const lease=sessionRequest(signal,20000);
  try{
    lease.assertCurrent();
    const address=ROOT+encodeURIComponent(storyId);
    const headers={Authorization:`Bearer ${account.token}`,Accept:'application/json'};
    const [s,e]=await Promise.all([
      fetch(address,{headers,credentials:'omit',signal:lease.signal}),
      fetch(address+'/manager-episodes',{headers,credentials:'omit',signal:lease.signal}),
    ]);
    lease.assertCurrent();
    if(!s.ok||!e.ok)throw Error(`MANAGER_HTTP_${!s.ok?s.status:e.status}`);
    const [story,episodes]:[unknown,unknown]=await Promise.all([s.json(),e.json()]);
    lease.assertCurrent();
    const result=parseManager(story,episodes,storyId);
    lease.assertCurrent();
    cache.delete(scope);
    cache.set(scope,{expires:Date.now()+TTL_MS,data:result});
    while(cache.size>6){const key=cache.keys().next().value;if(!key)break;cache.delete(key);}
    return result;
  }finally{lease.dispose();}
}
function dateLabel(value:string){const t=Date.parse(value);return Number.isFinite(t)?new Date(t).toISOString().slice(0,10):'';}
export function AuthorStoryManagerScreen({account,storyId}:{account:Account|null;storyId:string}){
  const {language,theme}=useAppState();const w=dictionary[language];const {back}=useNavigation();
  const scope=account?`${account.accountId}:${account.token}:${storyId}`:'';
  const [state,setState]=useState<State>({scope:'',loading:true,error:false,data:null});
  const [revision,setRevision]=useState(0);
  const force=useRef(false),lastRefresh=useRef(0);
  const [tab,setTab]=useState<Tab>('published');const [page,setPage]=useState(1);
  useEffect(()=>{
    if(!account){setState({scope:'',loading:false,error:false,data:null});return;}
    const controller=new AbortController(),forced=force.current;force.current=false;
    setState(old=>({scope,loading:true,error:false,data:old.scope===scope?old.data:null}));
    fetchManager(account,storyId,controller.signal,forced).then(data=>{
      if(!controller.signal.aborted)setState({scope,loading:false,error:false,data});
    }).catch(()=>{
      if(!controller.signal.aborted)setState(old=>({scope,loading:false,error:true,data:old.scope===scope?old.data:null}));
    });
    return()=>controller.abort();
  },[scope,revision]);
  const current=state.scope===scope?state:{scope,loading:true,error:false,data:null};
  const data=account?current.data:null;
  const published=useMemo(()=>data?.episodes.filter(e=>e.status==='published')||[],[data]);
  const drafts=useMemo(()=>{
    const d=data?.episodes.filter(e=>e.status!=='published')||[];
    return [...d].sort((a,b)=>{
      const aScheduled=a.status==='scheduled'&&!!a.scheduled,bScheduled=b.status==='scheduled'&&!!b.scheduled;
      if(aScheduled!==bScheduled)return aScheduled?-1:1;
      if(aScheduled&&bScheduled)return Date.parse(a.scheduled)-Date.parse(b.scheduled);
      return (Date.parse(b.updated)||0)-(Date.parse(a.updated)||0);
    });
  },[data]);
  const deleted=useMemo(()=>data?.deleted.filter(e=>Date.parse(e.expires)>Date.now())||[],[data]);
  const entries=tab==='published'?published:tab==='draft'?drafts:deleted;
  const maxPage=Math.max(1,Math.ceil(entries.length/LIMIT));
  const safePage=Math.min(page,maxPage);
  const shown=entries.slice((safePage-1)*LIMIT,safePage*LIMIT);
  function refresh(){if(current.loading||Date.now()-lastRefresh.current<30000)return;lastRefresh.current=Date.now();force.current=true;setRevision(v=>v+1);}
  const tabLabel=(value:Tab)=>value==='published'?w.published:value==='draft'?w.draft:w.deleted;
  const colors={text:theme.text,secondary:theme.secondary};
  return <View style={{flex:1,backgroundColor:theme.page}}>
    <View style={{height:60,flexDirection:'row',alignItems:'center',paddingHorizontal:16,backgroundColor:theme.surface,borderBottomWidth:1,borderColor:theme.border}}>
      <Pressable accessibilityRole="button" accessibilityLabel={w.back} onPress={back} style={{width:44,height:44,justifyContent:'center'}}><Text style={{fontSize:27,color:theme.text}}>{'<'}</Text></Pressable>
      <Text style={{flex:1,textAlign:'center',fontSize:16,fontWeight:'600',color:theme.text}}>{w.title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={w.refresh} disabled={current.loading||!account} onPress={refresh} style={{minWidth:44,alignItems:'flex-end',opacity:current.loading?0.4:1}}><Text style={{color:theme.secondary,fontSize:12}}>{w.refresh}</Text></Pressable>
    </View>
    {!account?<View style={{padding:24}}><Text style={{color:colors.secondary}}>{w.noAccount}</Text></View>:
    <ScrollView contentContainerStyle={{paddingBottom:40}}>
      {data?<View style={{padding:16,backgroundColor:theme.surface,flexDirection:'row',gap:16,alignItems:'center'}}>
        {data.story.cover?<Image source={{uri:data.story.cover}} style={{width:88,height:132,borderRadius:10}} resizeMode="cover"/>:<View style={{width:88,height:132,backgroundColor:theme.soft,borderRadius:10}}/>}
        <View style={{flex:1,gap:8}}><Text numberOfLines={2} style={{fontSize:19,lineHeight:29,color:theme.text,fontWeight:'600'}}>{data.story.title}</Text>
          <Text style={{color:theme.secondary,fontSize:12}}>{data.story.type} · {data.story.status}</Text>
          <Text style={{color:theme.secondary,fontSize:11}}>{w.episodes}: {data.episodes.length}</Text>
          {dateLabel(data.story.updated)?<Text style={{color:theme.muted,fontSize:11}}>{w.updated}: {dateLabel(data.story.updated)}</Text>:null}
        </View>
      </View>:null}
      {current.loading?<View style={{padding:20,alignItems:'center'}}><ActivityIndicator color={theme.icon}/><Text style={{color:theme.secondary,marginTop:10}}>{w.loading}</Text></View>:null}
      {current.error?<View style={{margin:14,padding:14,borderRadius:12,backgroundColor:theme.surface}}><Text accessibilityRole="alert" style={{color:theme.danger}}>{w.error}</Text><Pressable onPress={refresh} accessibilityRole="button" style={{paddingTop:10}}><Text style={{color:theme.link}}>{w.refresh}</Text></Pressable></View>:null}
      {data?<>
        <View style={{flexDirection:'row',paddingHorizontal:12,paddingVertical:12,gap:6,backgroundColor:theme.surface,marginTop:8}}>
          {(['published','draft',...(deleted.length?['deleted']:[])] as Tab[]).map(item=><Pressable key={item} accessibilityRole="button" accessibilityState={{selected:tab===item}} onPress={()=>{setTab(item);setPage(1);}} style={{flex:1,minHeight:42,paddingHorizontal:6,borderRadius:10,justifyContent:'center',alignItems:'center',backgroundColor:tab===item?theme.text:theme.soft}}><Text numberOfLines={1} style={{fontSize:12,fontWeight:'600',color:tab===item?theme.inverse:theme.secondary}}>{tabLabel(item)} {item==='published'?published.length:item==='draft'?drafts.length:deleted.length}</Text></Pressable>)}
        </View>
        <View style={{paddingHorizontal:14,paddingTop:14,gap:8}}>
          {shown.length===0?<View style={{padding:26,backgroundColor:theme.surface,borderRadius:12,alignItems:'center'}}><Text style={{color:theme.secondary}}>{w.empty}</Text></View>:
           shown.map((e,i)=>{
            if(tab==='deleted'){
              const item=e as DeletedEpisode;
              return <View key={item.id} style={{padding:16,borderRadius:12,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,gap:6}}>
                <Text style={{color:theme.text,fontWeight:'600',fontSize:14}}>EP {item.number} · {item.title}</Text>
                <Text style={{color:theme.secondary,fontSize:12}}>{item.days} {language==='km'?'ថ្ងៃនៅសល់':'days left'} · {dateLabel(item.expires)}</Text>
              </View>;
            }
            const item=e as ManagerEpisode;
            return <View key={item.id} style={{padding:16,borderRadius:12,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,gap:7}}>
              <Text numberOfLines={2} style={{color:theme.text,fontSize:14,fontWeight:'600'}}>EP {item.number} · {item.title}</Text>
              <Text style={{color:theme.secondary,fontSize:11}}>{item.status}{item.free?` · ${w.free}`:''}{item.adult?` · ${w.adult}`:''}{item.scheduled?` · ${w.scheduled} ${dateLabel(item.scheduled)}`:''}</Text>
              <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
                {[[w.views,item.views],[w.likes,item.likes],[w.comments,item.comments],[w.words,item.words],[w.pages,item.pages]].filter(([label,value])=>label!==w.pages||data.story.type==='manga').map(([label,value])=><Text key={String(label)} style={{color:theme.secondary,fontSize:11}}>{label}: {Number(value).toLocaleString()}</Text>)}
              </View>
              {item.earnings>0?<Text style={{color:theme.secondary,fontSize:11}}>{w.earnings}: ${item.earnings.toFixed(2)}</Text>:null}
            </View>;
           })}
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:48}}>
            <Pressable disabled={safePage<=1} onPress={()=>setPage(p=>Math.max(1,p-1))} style={{padding:10,opacity:safePage<=1?0.4:1}}><Text style={{color:theme.text}}>{w.previous}</Text></Pressable>
            <Text style={{color:theme.secondary,fontSize:12}}>{w.page} {safePage}/{maxPage} · {w.total} {entries.length}</Text>
            <Pressable disabled={safePage>=maxPage} onPress={()=>setPage(p=>Math.min(maxPage,p+1))} style={{padding:10,opacity:safePage>=maxPage?0.4:1}}><Text style={{color:theme.text}}>{w.next}</Text></Pressable>
          </View>
          <Text style={{textAlign:'center',fontSize:11,lineHeight:18,color:theme.muted}}>{w.readOnly}</Text>
        </View>
      </>:null}
    </ScrollView>}
  </View>;
}
