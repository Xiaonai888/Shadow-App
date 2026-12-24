/** Small native Echo composer. Public Feed only; more destinations need their own UI. */
import React,{useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Modal,Pressable,Text,TextInput,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
const ROOT='https://shadow-backend-kucw.onrender.com/api/echo-v2';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export type EchoSummary={count:number};
function asObject(value:unknown):Record<string,unknown>{return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};}
function integer(v:unknown){const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0;}
export async function getReelEchoCount(id:string,signal?:AbortSignal,account?:Account|null):Promise<EchoSummary>{
 if(!UUID.test(id))throw Error('INVALID_REEL_ID');
 const lease=sessionRequest(signal,12000);
 try{
  const response=await fetch(`${ROOT}/source/fast_video/${id}?limit=1`,{signal:lease.signal,credentials:'omit',headers:{Accept:'application/json',...(account?.token?{Authorization:`Bearer ${account.token}`}:{})}});
  lease.assertCurrent();
  const data=asObject(await response.json());
  lease.assertCurrent();
  if(!response.ok||data.ok!==true)throw Error('ECHO_COUNT_UNAVAILABLE');
  return {count:integer(data.echo_count)};
 }finally{lease.dispose();}
}
export async function sendReelEcho(id:string,account:Account,text:string,signal?:AbortSignal):Promise<EchoSummary>{
 if(!UUID.test(id)||!account.token)throw Error('ECHO_LOGIN_REQUIRED');
 const clean=text.trim();if(clean.length>280)throw Error('ECHO_TEXT_TOO_LONG');
 const lease=sessionRequest(signal,16000);
 try{
  const response=await fetch(ROOT,{method:'POST',signal:lease.signal,credentials:'omit',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({source_type:'fast_video',source_id:id,echo_text:clean,destination:'feed',audience:'public',selected_reader_ids:[]})});
  lease.assertCurrent();
  const data=asObject(await response.json());
  lease.assertCurrent();
  if(!response.ok||data.ok!==true)throw Error(typeof data.message==='string'?data.message.slice(0,120):`ECHO_HTTP_${response.status}`);
  return {count:integer(data.echo_count)};
 }finally{lease.dispose();}
}

const words={
 km:{title:'Echo វីដេអូនេះ',label:'ចែករំលែកទៅ Feed សាធារណៈ',placeholder:'សរសេរសាររបស់អ្នក (មិនចាំបាច់)',send:'Echo',cancel:'បិទ',loading:'កំពុងផ្ទុក...',error:'មានបញ្ហា សាកម្តងទៀត',login:'ចូលគណនីសិន',success:'Echo បានជោគជ័យ',count:'ចំនួន Echo'},
 en:{title:'Echo this Reel',label:'Share to your public Feed',placeholder:'Add a message (optional)',send:'Echo',cancel:'Close',loading:'Loading...',error:'Could not complete Echo',login:'Sign in first',success:'Echo shared',count:'Echoes'},
 zh:{title:'转发此视频',label:'分享到公开动态',placeholder:'写点文字（可选）',send:'转发',cancel:'关闭',loading:'加载中',error:'无法完成',login:'请先登录',success:'转发成功',count:'转发'},
 ja:{title:'この動画をEcho',label:'公開フィードに共有',placeholder:'メッセージ（任意）',send:'Echo',cancel:'閉じる',loading:'読み込み中',error:'共有に失敗',login:'ログインしてください',success:'共有しました',count:'Echo'},
 ko:{title:'릴 Echo',label:'공개 피드에 공유',placeholder:'메시지 (선택)',send:'Echo',cancel:'닫기',loading:'불러오는 중',error:'공유하지 못했습니다',login:'로그인 필요',success:'Echo 완료',count:'Echo'},
};
type Lang=keyof typeof words;
export function ReelsEchoSheet({videoId,account,language,onClose,onLogin}:{videoId:string|null;account:Account|null;language:Lang;onClose:()=>void;onLogin:()=>void}){
 const w=words[language];const [body,setBody]=useState(''),[count,setCount]=useState<number|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(false);
 const abort=useRef<AbortController|null>(null),lock=useRef(false);
 useEffect(()=>{
  abort.current?.abort();abort.current=null;setBody('');setCount(null);setError('');setSuccess(false);
  if(!videoId)return;
  const controller=new AbortController();abort.current=controller;
  void getReelEchoCount(videoId,controller.signal,account).then(result=>{if(!controller.signal.aborted)setCount(result.count);}).catch(()=>{});
  return()=>{controller.abort();if(abort.current===controller)abort.current=null;};
 },[videoId,account?.accountId]);
 async function submit(){
  if(!videoId||lock.current)return;
  if(!account){onClose();onLogin();return;}
  lock.current=true;setBusy(true);setError('');abort.current?.abort();const ctrl=new AbortController();abort.current=ctrl;
  try{const receipt=await sendReelEcho(videoId,account,body,ctrl.signal);if(!ctrl.signal.aborted){setCount(receipt.count);setSuccess(true);}}
  catch{if(!ctrl.signal.aborted)setError(w.error);}
  finally{if(abort.current===ctrl)abort.current=null;lock.current=false;setBusy(false);}
 }
 const close=()=>{if(busy)return;abort.current?.abort();onClose();};
 return <Modal visible={!!videoId} transparent animationType="fade" onRequestClose={close}>
  <View style={{flex:1,justifyContent:'center',padding:20,backgroundColor:'rgba(0,0,0,0.75)'}}>
   <View style={{borderRadius:16,backgroundColor:'#19191e',padding:20,gap:14}}>
    <Text style={{color:'white',fontSize:19,fontWeight:'700'}}>{w.title}</Text>
    <Text style={{color:'#c4c4ca',fontSize:12}}>{w.label}{count!==null?` · ${w.count}: ${count}`:''}</Text>
    {success?<Text accessibilityRole="alert" style={{color:'#fde68a'}}>{w.success}</Text>:<TextInput editable={!busy} placeholder={w.placeholder} placeholderTextColor="#999" value={body} onChangeText={setBody} maxLength={280} multiline style={{minHeight:95,borderWidth:1,borderColor:'#444',borderRadius:10,padding:12,color:'white',textAlignVertical:'top'}}/>}
    {error?<Text accessibilityRole="alert" style={{color:'#ffb4b4'}}>{error}</Text>:null}
    <View style={{flexDirection:'row',justifyContent:'flex-end',gap:16}}>
      <Pressable accessibilityRole="button" disabled={busy} onPress={close} style={{padding:12}}><Text style={{color:'#ddd'}}>{w.cancel}</Text></Pressable>
      {!success?<Pressable accessibilityRole="button" disabled={busy} onPress={()=>void submit()} style={{padding:12,backgroundColor:'#eab308',borderRadius:8,minWidth:90,alignItems:'center'}}>{busy?<ActivityIndicator color="black"/>:<Text style={{color:'black',fontWeight:'700'}}>{account?w.send:w.login}</Text>}</Pressable>:null}
    </View>
   </View>
  </View>
 </Modal>;
}
