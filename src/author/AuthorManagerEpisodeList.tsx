/** Read-only episode rows; no unverified edit, delete or restore actions. */
import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {ManagerEpisode,DeletedEpisode} from './AuthorStoryManagerScreen';
import type {ManagerTab} from './AuthorManagerTabs';
export type ManagerListLabels={empty:string;views:string;likes:string;comments:string;words:string;pages:string;earnings:string;free:string;adult:string;scheduled:string;previous:string;next:string;page:string;total:string;perPage:string;daysLeft:string;restoreBy:string};
const sizes=[20,30,50,100] as const;
function stamp(v:string){const t=Date.parse(v);return Number.isFinite(t)?new Date(t).toISOString().slice(0,10):'';}
export function AuthorManagerEpisodeList({tab,entries,page,pageSize,onPage,onSize,storyType,labels}:{tab:ManagerTab;entries:ReadonlyArray<ManagerEpisode|DeletedEpisode>;page:number;pageSize:number;onPage:(n:number)=>void;onSize:(n:number)=>void;storyType:string;labels:ManagerListLabels}){
 const {theme}=useAppState();
 const totalPages=Math.max(1,Math.ceil(entries.length/pageSize));const safePage=Math.max(1,Math.min(page,totalPages));
 const first=(safePage-1)*pageSize;const visible=entries.slice(first,first+pageSize);
 return <View style={{backgroundColor:theme.surface}}>
  {visible.length?visible.map(entry=>{
   const deleted=tab==='deleted';const e=entry as ManagerEpisode;const gone=entry as DeletedEpisode;
   const remaining=gone.expires?Math.max(0,Math.ceil((Date.parse(gone.expires)-Date.now())/86400000)):gone.days;
   return <View key={entry.id} style={{paddingHorizontal:16,paddingVertical:17,borderBottomWidth:1,borderBottomColor:theme.border,gap:7}}>
    <Text numberOfLines={2} style={{fontSize:13,fontWeight:'500',color:theme.text}}>EP {entry.number}: {entry.title}</Text>
    {deleted?<><Text style={{fontSize:11,color:theme.secondary}}>{labels.restoreBy} {stamp(gone.expires)}</Text><Text style={{fontSize:11,color:'#e5484d'}}>{labels.daysLeft}: {remaining}</Text></>:<>
     <Text style={{fontSize:11,color:theme.secondary}}>{e.status}{e.free?` · ${labels.free}`:''}{e.adult?` · ${labels.adult}`:''}{e.scheduled?` · ${labels.scheduled} ${stamp(e.scheduled)}`:''}</Text>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>{([[labels.views,e.views],[labels.likes,e.likes],[labels.comments,e.comments],[labels.words,e.words],...(storyType==='manga'?[[labels.pages,e.pages] as [string,number]]:[])] as [string,number][]).map(([label,n])=><Text key={label} style={{fontSize:11,color:theme.secondary}}>{label}: {n.toLocaleString()}</Text>)}</View>
     {e.earnings>0?<Text style={{fontSize:11,color:theme.secondary}}>{labels.earnings}: ${e.earnings.toFixed(2)}</Text>:null}
    </>}
   </View>;
  }):<View style={{padding:48,alignItems:'center'}}><Text style={{color:theme.secondary,fontSize:13,textAlign:'center'}}>{labels.empty}</Text></View>}
  {entries.length>20?<View style={{paddingHorizontal:12,paddingVertical:12,borderTopWidth:1,borderTopColor:theme.border,gap:10}}>
   <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:6}}><Text style={{fontSize:11,color:theme.secondary}}>{labels.perPage}</Text>{sizes.map(n=><Pressable key={n} accessibilityRole="button" accessibilityState={{selected:n===pageSize}} onPress={()=>{onSize(n);onPage(1);}} style={{borderRadius:7,borderWidth:1,borderColor:theme.border,backgroundColor:n===pageSize?theme.soft:theme.surface,paddingVertical:7,paddingHorizontal:9}}><Text style={{fontSize:11,color:theme.text}}>{n}</Text></Pressable>)}</View>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={{fontSize:11,color:theme.secondary}}>{labels.page} {safePage}/{totalPages} · {labels.total} {entries.length}</Text><View style={{flexDirection:'row',gap:16}}><Pressable accessibilityRole="button" accessibilityLabel={labels.previous} disabled={safePage<=1} onPress={()=>onPage(safePage-1)} style={{padding:8,opacity:safePage<=1?0.3:1}}><Text style={{color:theme.text}}>{'<'}</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel={labels.next} disabled={safePage>=totalPages} onPress={()=>onPage(safePage+1)} style={{padding:8,opacity:safePage>=totalPages?0.3:1}}><Text style={{color:theme.text}}>{'>'}</Text></Pressable></View></View>
  </View>:null}
 </View>;
}
