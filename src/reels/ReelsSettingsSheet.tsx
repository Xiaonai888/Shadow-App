import React,{useState} from 'react';
import {Modal,Pressable,Share,Switch,Text,View} from 'react-native';
const labels={km:['ការកំណត់','ល្បឿនចាក់','ចាក់វីដេអូបន្ទាប់ដោយស្វ័យប្រវត្តិ','ចែករំលែកតំណ YouTube','បិទ','មិនអាចចែករំលែកបាន'],en:['Settings','Playback speed','Auto next video','Share YouTube link','Close','Unable to share'],zh:['设置','播放速度','自动播放下一个','分享 YouTube 链接','关闭','分享失败'],ja:['設定','再生速度','次の動画を自動再生','YouTube リンクを共有','閉じる','共有できません'],ko:['설정','재생 속도','다음 동영상 자동 재생','YouTube 링크 공유','닫기','공유 실패']};
export function ReelsSettingsSheet({visible,language,speed,onSpeed,autoNext,onAutoNext,youtubeId,onClose}:{visible:boolean;language:string;speed:number;onSpeed:(n:number)=>void;autoNext:boolean;onAutoNext:(v:boolean)=>void;youtubeId?:string;onClose:()=>void}){
 const w=labels[language as keyof typeof labels]||labels.en;
 const [error,setError]=useState(false),[busy,setBusy]=useState(false);
 async function share(){if(busy||!youtubeId||!/^[A-Za-z0-9_-]{11}$/.test(youtubeId))return;setBusy(true);setError(false);try{await Share.share({message:`https://www.youtube.com/watch?v=${youtubeId}`});}catch{setError(true);}finally{setBusy(false);}}
 return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
 <View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'rgba(0,0,0,0.55)'}}>
 <View style={{backgroundColor:'#fff',borderRadius:20,padding:20,gap:18}}>
 <Text style={{fontSize:19,fontWeight:'600',color:'#171717'}}>{w[0]}</Text>
 <Text style={{color:'#333'}}>{w[1]}</Text>
 <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{[0.5,1,1.5,2].map(n=><Pressable key={n} accessibilityRole="button" accessibilityState={{selected:speed===n}} onPress={()=>onSpeed(n)} style={{padding:12,borderRadius:12,backgroundColor:speed===n?'#facc15':'#eee'}}><Text style={{color:'#171717'}}>{n}×</Text></Pressable>)}</View>
 <View style={{flexDirection:'row',alignItems:'center',gap:12}}><Text style={{flex:1,color:'#333'}}>{w[2]}</Text><Switch value={autoNext} onValueChange={onAutoNext}/></View>
 <Pressable accessibilityRole="button" disabled={busy||!youtubeId} onPress={()=>void share()} style={{padding:12,backgroundColor:'#eee',borderRadius:12}}><Text style={{color:'#171717'}}>{w[3]}</Text></Pressable>
 {error&&<Text style={{color:'#b91c1c'}}>{w[5]}</Text>}
 <Pressable accessibilityRole="button" onPress={()=>{setError(false);onClose();}} style={{padding:13,alignItems:'center',backgroundColor:'#facc15',borderRadius:12}}><Text style={{color:'#171717'}}>{w[4]}</Text></Pressable>
 </View></View></Modal>;
}
