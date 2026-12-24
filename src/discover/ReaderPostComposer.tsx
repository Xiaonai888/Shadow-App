import React,{useEffect,useRef,useState} from 'react';
import {Modal,View,Text,TextInput,Pressable,ActivityIndicator,Image,ScrollView} from 'react-native';
import {useAccount} from '../auth/AccountSession';
import {useAppState} from '../core/AppState';
import {publishReaderText} from './readerPostComposerApi';
import {pickReaderPhotos,validateReaderPhotos,READER_POST_IMAGE_LIMIT,type PreparedReaderPhoto} from './readerPostImagePicker';
import {uploadReaderPostPhoto} from './readerPostDirectUpload';
const copy={
 km:{write:'ចែករំលែកគំនិតរបស់អ្នក...',post:'Post អ្នកអានថ្មី',public:'សាធារណៈ',cancel:'បិទ',publish:'បង្ហោះ',add:'បន្ថែមរូបភាព',remove:'ដករូបភាព',size:'រូបភាពធំពេក ឬច្រើនជាងកំណត់',failed:'មិនអាចរៀបចំរូបភាពបាន',upload:'កំពុង Upload រូប',sending:'កំពុងបង្ហោះ...',ambiguous:'មិនអាចបញ្ជាក់ការបង្ហោះ។ សូមពិនិត្យ Feed មុនសាកម្ដងទៀត។',partial:'បានបង្ហោះ ប៉ុន្តែ Tag មិនបានរក្សាទុក',uploadFailed:'Upload រូបភាពបរាជ័យ។ អាចសាកបង្ហោះម្ដងទៀត។'},
 en:{write:'Share your thoughts...',post:'New Reader Post',public:'Public',cancel:'Close',publish:'Publish',add:'Add photos',remove:'Remove photo',size:'Photo count or size limit exceeded',failed:'Could not prepare photos',upload:'Uploading photo',sending:'Publishing...',ambiguous:'Publication unconfirmed. Check your feed before trying again.',partial:'Published, but tags could not be saved.',uploadFailed:'Photo upload failed. You can retry.'},
 zh:{write:'分享你的想法...',post:'新建读者帖子',public:'公开',cancel:'关闭',publish:'发布',add:'添加图片',remove:'移除图片',size:'图片数量或大小超限',failed:'无法处理图片',upload:'正在上传图片',sending:'正在发布...',ambiguous:'发布状态未知，请先检查动态再重试。',partial:'已发布，但标签未保存',uploadFailed:'图片上传失败，可以重试'},
 ja:{write:'あなたの考えを共有...',post:'新しい読者投稿',public:'公開',cancel:'閉じる',publish:'投稿',add:'写真を追加',remove:'写真を削除',size:'写真の枚数または容量が上限を超えています',failed:'写真を処理できませんでした',upload:'写真を送信中',sending:'投稿中...',ambiguous:'投稿状態を確認できません。再試行前にフィードをご確認ください。',partial:'投稿されましたがタグを保存できませんでした',uploadFailed:'写真のアップロードに失敗しました。再試行できます'},
 ko:{write:'생각을 공유해 보세요...',post:'새 독자 게시물',public:'공개',cancel:'닫기',publish:'게시',add:'사진 추가',remove:'사진 삭제',size:'사진 수량 또는 용량 초과',failed:'사진을 처리할 수 없습니다',upload:'사진 업로드 중',sending:'게시 중...',ambiguous:'게시 여부를 확인할 수 없습니다. 다시 시도하기 전에 피드를 확인하세요.',partial:'게시되었지만 태그를 저장하지 못했습니다',uploadFailed:'사진 업로드 실패. 다시 시도할 수 있습니다'},
};
export function ReaderPostComposer({onPublished}:{onPublished:()=>void}){
 const {account}=useAccount(),{theme,language}=useAppState();const w=copy[language];
 const [visible,setVisible]=useState(false),[text,setText]=useState(''),[photos,setPhotos]=useState<PreparedReaderPhoto[]>([]);
 const [busy,setBusy]=useState(false),[choosing,setChoosing]=useState(false),[stage,setStage]=useState(''),[notice,setNotice]=useState(''),[uncertain,setUncertain]=useState(false);
 const request=useRef<AbortController|null>(null),pickGeneration=useRef(0),uploaded=useRef<Map<string,string>>(new Map());
 useEffect(()=>{request.current?.abort();request.current=null;pickGeneration.current++;uploaded.current.clear();setVisible(false);setText('');setPhotos([]);setBusy(false);setChoosing(false);setStage('');setNotice('');setUncertain(false);return()=>{request.current?.abort();pickGeneration.current++;uploaded.current.clear();};},[account?.accountId,account?.token]);
 function close(){if(busy||choosing)return;setVisible(false);setText('');setPhotos([]);setNotice('');setUncertain(false);uploaded.current.clear();pickGeneration.current++;}
 async function choose(){if(busy||choosing||photos.length>=READER_POST_IMAGE_LIMIT)return;const current=pickGeneration.current;setChoosing(true);setNotice('');try{
  const incoming=await pickReaderPhotos(READER_POST_IMAGE_LIMIT-photos.length);
  if(current!==pickGeneration.current||!incoming)return;
  const merged=[...photos,...incoming];validateReaderPhotos(merged);setPhotos(merged);
 }catch(e){if(current===pickGeneration.current)setNotice(e instanceof Error&&/LIMIT|SIZE|COMPRESSION/.test(e.message)?w.size:w.failed);}finally{if(current===pickGeneration.current)setChoosing(false);}}
 function remove(id:string){if(busy||choosing)return;setPhotos(items=>items.filter(x=>x.id!==id));uploaded.current.delete(id);setNotice('');}
 async function submit(){if(!account||request.current||choosing||uncertain||(!text.trim()&&!photos.length))return;
  const controller=new AbortController();request.current=controller;setBusy(true);setNotice('');let publishing=false;
  try{const urls:string[]=[];
   for(let i=0;i<photos.length;i++){
    const photo=photos[i];setStage(`${w.upload} ${i+1}/${photos.length}`);
    let url=uploaded.current.get(photo.id);
    if(!url){url=await uploadReaderPostPhoto(account,photo,controller.signal);uploaded.current.set(photo.id,url);}
    urls.push(url);
   }
   if(controller.signal.aborted)return;
   publishing=true;setStage(w.sending);
   const result=await publishReaderText(account,text,controller.signal,urls);
   if(controller.signal.aborted)return;
   setVisible(false);setText('');setPhotos([]);setNotice(result==='partial'?w.partial:'');uploaded.current.clear();onPublished();
  }catch{if(!controller.signal.aborted){setNotice(publishing?w.ambiguous:w.uploadFailed);setUncertain(publishing);}}
  finally{if(request.current===controller){request.current=null;setBusy(false);setStage('');}}
 }
 if(!account)return null;
 return <View style={{gap:8}}>
  <Pressable accessibilityRole="button" onPress={()=>{setNotice('');setVisible(true);}} style={{minHeight:46,padding:12,justifyContent:'center',borderWidth:1,borderColor:theme.border,borderRadius:13,backgroundColor:theme.surface}}><Text style={{color:theme.secondary}}>{w.write}</Text></Pressable>
  {!visible&&!!notice?<Text style={{color:theme.secondary}}>{notice}</Text>:null}
  <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
   <View style={{flex:1,backgroundColor:'#0008',justifyContent:'center',padding:16}}>
    <View style={{backgroundColor:theme.surface,borderRadius:14,padding:16,gap:12,maxHeight:'88%'}}>
     <Text style={{color:theme.text,fontSize:17,fontWeight:'700'}}>{w.post}</Text>
     <Text style={{color:theme.secondary,fontSize:12}}>{w.public}</Text>
     <TextInput multiline maxLength={10000} value={text} onChangeText={setText} editable={!busy&&!uncertain} placeholder={w.write} placeholderTextColor={theme.muted} style={{minHeight:100,maxHeight:180,color:theme.text,textAlignVertical:'top'}}/>
     <Text style={{color:theme.muted,fontSize:11}}>{text.length}/10000</Text>
     {photos.length?<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>{photos.map(p=><View key={p.id} style={{width:100,gap:4}}><Image source={{uri:p.uri}} style={{width:100,height:120,backgroundColor:theme.soft,borderRadius:8}} resizeMode="cover"/><Pressable disabled={busy||choosing} accessibilityRole="button" accessibilityLabel={w.remove} onPress={()=>remove(p.id)} style={{minHeight:34,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:12,color:theme.danger}}>{w.remove} ×</Text></Pressable></View>)}</ScrollView>:null}
     <Pressable accessibilityRole="button" disabled={busy||choosing||uncertain||photos.length>=5} onPress={choose} style={{minHeight:40,justifyContent:'center'}}><Text style={{color:theme.link}}>{choosing?'…':`${w.add} (${photos.length}/${READER_POST_IMAGE_LIMIT})`}</Text></Pressable>
     {stage?<Text style={{color:theme.secondary,fontSize:12}}>{stage}</Text>:null}
     {notice?<Text style={{color:theme.danger,fontSize:12}}>{notice}</Text>:null}
     <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
      <Pressable disabled={busy||choosing} accessibilityRole="button" onPress={close} style={{padding:11,minHeight:44}}><Text style={{color:theme.text}}>{w.cancel}</Text></Pressable>
      <Pressable disabled={busy||choosing||uncertain||(!text.trim()&&!photos.length)} accessibilityRole="button" onPress={submit} style={{padding:11,minHeight:44}}>{busy?<ActivityIndicator color={theme.icon}/>:<Text style={{color:theme.link,fontWeight:'700'}}>{w.publish}</Text>}</Pressable>
     </View>
    </View>
   </View>
  </Modal>
 </View>;
}
