import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,FlatList,KeyboardAvoidingView,Modal,Platform,Pressable,Text,TextInput,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {createReelComment,listReelComments,type ReelComment} from './reelsSocialApi';
const locale={
 km:{title:'មតិយោបល់',close:'បិទ',empty:'មិនទាន់មានមតិ',more:'បង្ហាញបន្ថែម',send:'ផ្ញើ',placeholder:'សរសេរមតិ...',login:'ចូលគណនីដើម្បីបញ្ចេញមតិ',error:'មិនអាចទាញមតិបាន',retry:'សាកម្ដងទៀត'},
 en:{title:'Comments',close:'Close',empty:'No comments yet',more:'Load more',send:'Send',placeholder:'Write a comment...',login:'Sign in to comment',error:'Could not load comments',retry:'Retry'},
 zh:{title:'评论',close:'关闭',empty:'暂无评论',more:'加载更多',send:'发送',placeholder:'写评论...',login:'登录后评论',error:'无法加载评论',retry:'重试'},
 ja:{title:'コメント',close:'閉じる',empty:'コメントはありません',more:'もっと見る',send:'送信',placeholder:'コメントを書く...',login:'ログインしてコメント',error:'読み込みに失敗',retry:'再試行'},
 ko:{title:'댓글',close:'닫기',empty:'댓글이 없습니다',more:'더 보기',send:'보내기',placeholder:'댓글 쓰기...',login:'로그인 후 댓글 작성',error:'댓글을 불러오지 못했습니다',retry:'재시도'},
};
export function ReelsCommentsSheet({videoId,account,language,onClose,onLogin}:{videoId:string|null;account:Account|null;language:keyof typeof locale;onClose:()=>void;onLogin:()=>void}){
 const w=locale[language];const [rows,setRows]=useState<ReelComment[]>([]),[text,setText]=useState(''),[count,setCount]=useState(0),[offset,setOffset]=useState(0),[more,setMore]=useState(false),[loading,setLoading]=useState(false),[posting,setPosting]=useState(false),[error,setError]=useState('');
 const pending=useRef(false),controller=useRef<AbortController|null>(null),live=useRef(true);
 useEffect(()=>{live.current=true;return()=>{live.current=false;controller.current?.abort();};},[]);
 async function load(reset=false){
  if(!videoId||pending.current)return;
  const nextOffset=reset?0:offset;pending.current=true;setLoading(true);setError('');const c=new AbortController();controller.current=c;
  try{
   const page=await listReelComments(videoId,nextOffset,account,c.signal);
   if(!c.signal.aborted&&live.current){
    setRows(old=>{const base=reset?[]:old;const seen=new Set(base.map(x=>x.id));return [...base,...page.comments.filter(x=>!seen.has(x.id))];});
    setCount(page.count);setOffset(page.next);setMore(page.more);
   }
  }catch{if(!c.signal.aborted&&live.current)setError(w.error);}
  finally{pending.current=false;if(live.current&&!c.signal.aborted)setLoading(false);}
 }
 useEffect(()=>{
  controller.current?.abort();pending.current=false;setRows([]);setText('');setOffset(0);setMore(false);setCount(0);setLoading(false);setError('');
  if(videoId)void load(true);
  return()=>{controller.current?.abort();pending.current=false;};
 },[videoId,account?.accountId,account?.token]);
 async function send(){
  if(!videoId||posting||!text.trim())return;
  if(!account){onClose();onLogin();return;}
  setPosting(true);setError('');
  try{const total=await createReelComment(videoId,account,text);if(live.current){setText('');setCount(total);setOffset(0);setRows([]);setMore(false);await load(true);}}
  catch{if(live.current)setError(w.error);}
  finally{if(live.current)setPosting(false);}
 }
 return <Modal visible={!!videoId} animationType="slide" transparent onRequestClose={onClose}>
  <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.55)'}}>
   <View style={{height:'70%',backgroundColor:'#fff',borderTopLeftRadius:18,borderTopRightRadius:18,overflow:'hidden'}}>
    <View style={{height:52,flexDirection:'row',alignItems:'center',paddingHorizontal:16,justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#e4e4e7'}}>
     <Text style={{fontWeight:'700',fontSize:16,color:'#18181b'}}>{w.title} {count?`(${count})`:''}</Text>
     <Pressable accessibilityRole="button" accessibilityLabel={w.close} onPress={onClose} style={{padding:8}}><Text style={{fontSize:18,color:'#18181b'}}>×</Text></Pressable>
    </View>
    <FlatList data={rows} keyExtractor={c=>c.id} contentContainerStyle={{padding:16,gap:16,flexGrow:1}} keyboardShouldPersistTaps="handled"
     renderItem={({item})=><View style={{gap:4}}><Text style={{color:'#333',fontWeight:'600',fontSize:13}}>{item.name}</Text><Text style={{color:'#18181b',fontSize:14}}>{item.deleted?'…':item.body}</Text></View>}
     ListEmptyComponent={!loading&&!error?<Text style={{color:'#71717a',textAlign:'center',paddingVertical:30}}>{w.empty}</Text>:null}
     ListFooterComponent={<View style={{alignItems:'center',gap:9,paddingVertical:10}}>{loading?<ActivityIndicator/>:null}{!!error?<Pressable onPress={()=>void load(rows.length===0)}><Text style={{color:'#a32d2d'}}>{error} · {w.retry}</Text></Pressable>:null}{!loading&&more&&!error?<Pressable onPress={()=>void load()}><Text style={{color:'#5b21b6',fontWeight:'600'}}>{w.more}</Text></Pressable>:null}</View>}/>
    <View style={{paddingHorizontal:12,paddingVertical:10,flexDirection:'row',gap:10,borderTopWidth:1,borderTopColor:'#e4e4e7',alignItems:'center'}}>
     {account?<TextInput value={text} onChangeText={setText} placeholder={w.placeholder} multiline maxLength={1000} placeholderTextColor="#777" style={{flex:1,maxHeight:96,minHeight:44,borderWidth:1,borderColor:'#ddd',borderRadius:10,paddingHorizontal:12,color:'#18181b'}}/>:
      <Pressable onPress={()=>{onClose();onLogin();}} style={{flex:1,minHeight:44,justifyContent:'center'}}><Text style={{color:'#6d28d9'}}>{w.login}</Text></Pressable>}
     {account?<Pressable onPress={()=>void send()} disabled={posting||!text.trim()} accessibilityRole="button" style={{paddingHorizontal:14,minHeight:44,justifyContent:'center'}}><Text style={{color:posting||!text.trim()?'#aaa':'#6d28d9',fontWeight:'700'}}>{w.send}</Text></Pressable>:null}
    </View>
   </View>
  </KeyboardAvoidingView>
 </Modal>;
}
