import React,{useEffect,useMemo,useState,useRef} from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import type {ChatDocument,ChatMessage} from './episodeTypes';
import type {ReaderPreferences} from './readerPreferences';

const words={km:{next:'ចុចដើម្បីបន្ត',end:'ចប់ភាគ',media:'សារសំឡេងមិនទាន់គាំទ្រ'},en:{next:'Tap to continue',end:'End of episode',media:'Voice playback not supported yet'},zh:{next:'点击继续',end:'本集结束',media:'暂不支持语音播放'},ja:{next:'タップして続ける',end:'エピソード終了',media:'音声再生は未対応です'},ko:{next:'탭하여 계속',end:'회차 종료',media:'음성 재생은 아직 지원되지 않습니다'}};
export function ChatEpisodeContent({doc,language,preferences,onProgress}:{doc:ChatDocument;language:'km'|'en'|'zh'|'ja'|'ko';preferences:ReaderPreferences;onProgress:(value:number)=>void}){
 const [visible,setVisible]=useState(1);
 const count=useRef(1);
 const dark=preferences.color==='dark';
 useEffect(()=>{count.current=1;setVisible(1);},[doc]);
 const people=useMemo(()=>new Map(doc.characters.map(c=>[c.id,c])),[doc]);
 const lead=doc.leadCharacterId||doc.characters.find(x=>x.isLead||x.chatSide==='right')?.id||doc.characters[0]?.id||'';
 const lex=words[language];
 const reveal=()=>{if(count.current<doc.messages.length){const next=++count.current;setVisible(next);onProgress(100*next/doc.messages.length);}};
 return <View style={{gap:10,paddingVertical:12}}>
 {doc.messages.slice(0,visible).map((m:ChatMessage,i)=>{
  const person=people.get(m.characterId),right=!!lead&&m.characterId===lead;
  const center=!m.characterId||m.type==='aside'||m.type==='author_note'||m.type==='notification';
  const messageImage=m.imageUrl&&(m.type==='image'||m.type==='sticker');
  return <View key={`${m.id}-${i}`} style={{alignItems:center?'center':right?'flex-end':'flex-start',paddingHorizontal:5}}>
   {person&&!center?<Text style={{color:'#85818b',fontSize:11,marginBottom:4}}>{person.nickname}</Text>:null}
   <View style={{maxWidth:center?'94%':'81%',borderRadius:16,padding:messageImage?4:12,backgroundColor:dark?(right?'#493660':'#303030'):center?'#f0f0f0':right?'#ede2ff':'#f3f3f3'}}>
    {messageImage?<Image source={{uri:m.imageUrl!}} resizeMode="contain" style={{width:220,height:220,borderRadius:12}}/>:
     <Text style={{color:dark?'#eeeeee':'#252525',fontSize:preferences.fontSize*0.85,lineHeight:preferences.fontSize*1.45}}>{m.type==='audio'||m.type==='voice'?lex.media:m.text}</Text>}
   </View>
  </View>;
 })}
 <Pressable accessibilityRole="button" onPress={reveal} disabled={visible>=doc.messages.length} style={{alignSelf:'center',padding:14,marginTop:8,borderRadius:20,backgroundColor:dark?'#303030':'#f4f4f4'}}>
  <Text style={{color:dark?'#eeeeee':'#555'}}>{visible>=doc.messages.length?lex.end:`${lex.next} · ${visible}/${doc.messages.length}`}</Text>
 </Pressable>
 </View>;
}
