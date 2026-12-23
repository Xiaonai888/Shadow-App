import React,{useState} from 'react';
import {ScrollView,Text,View,Pressable,ActivityIndicator} from 'react-native';
import {useAppState} from '../core/AppState';
import type {Account} from '../auth/authTypes';
import {useProgressWriter} from './useProgressWriter';
import {useNavigation} from '../core/Navigation';
import {useEpisodeNeighbors} from './useEpisodeNeighbors';
import {useQualifiedView} from './useQualifiedView';
import {useEpisodeRead} from './useEpisodeRead';
const labels={km:['ចូលគណនីដើម្បីអាន','ភាគនេះជាប់សោ','ទម្រង់នេះមិនទាន់គាំទ្រ','មិនអាចបើកភាគនេះ','ចំណាំអ្នកនិពន្ធ'],en:['Sign in to read','Episode locked','Content format not supported yet','Episode unavailable','Author note'],zh:['登录后阅读','章节已锁定','暂不支持此格式','章节不可用','作者的话'],ja:['ログインして読む','ロックされた話','未対応の形式','閲覧できません','作者コメント'],ko:['로그인 후 읽기','잠긴 회차','지원하지 않는 형식','회차를 읽을 수 없습니다','작가의 말']};
export function EpisodeReaderScreen({account,storyId,episodeId,onLogin}:{account:Account|null;storyId:string;episodeId:string;onLogin:()=>void}){
 const {switchEpisode}=useNavigation();const neighbors=useEpisodeNeighbors(storyId,episodeId,!!account);
 const {theme,styles,t,language}=useAppState();const {state,retry}=useEpisodeRead(account,storyId,episodeId);const [size,setSize]=useState(18);const w=labels[language];const gate=useProgressWriter(account,state.kind==='ready'?state.episode:null);
 const observeView=useQualifiedView(account,state.kind==='ready'?state.episode:null);
 const navLabels={km:['ភាគមុន','ភាគបន្ទាប់'],en:['Previous episode','Next episode'],zh:['上一章','下一章'],ja:['前の話','次の話'],ko:['이전 회차','다음 회차']}[language];
 const controls=<View style={{flexDirection:'row',justifyContent:'space-between',gap:12}}>{[neighbors.previous,neighbors.next].map((item,i)=><Pressable key={i} accessibilityRole="button" accessibilityState={{disabled:!item}} disabled={!item} style={[styles.outline,!item&&{opacity:0.35}]} onPress={()=>{if(item)switchEpisode(storyId,item.id)}}><Text style={styles.bold}>{navLabels[i]}</Text></Pressable>)}</View>;
 return <ScrollView scrollEventThrottle={250} onScroll={e=>{const {contentOffset,contentSize,layoutMeasurement}=e.nativeEvent;const range=contentSize.height-layoutMeasurement.height;if(range>0&&contentOffset.y>0)observeView(100*contentOffset.y/range);if(gate&&range>0&&contentOffset.y>0){gate.observe(100*contentOffset.y/range);void gate.flush().catch(()=>{});}}} key={episodeId} style={styles.fill} contentContainerStyle={styles.content}>
 {state.kind==='loading'?<ActivityIndicator color={theme.icon}/>:state.kind==='ready'?<><Text style={styles.muted}>{state.episode.storyTitle}</Text><Text style={styles.heading}>{state.episode.title}</Text><View style={{flexDirection:'row',gap:20}}><Pressable accessibilityLabel="Decrease font size" onPress={()=>setSize(x=>Math.max(14,x-2))}><Text style={styles.bold}>A−</Text></Pressable><Pressable accessibilityLabel="Increase font size" onPress={()=>setSize(x=>Math.min(30,x+2))}><Text style={styles.bold}>A+</Text></Pressable></View><Text style={{color:theme.text,fontSize:size,lineHeight:size*2}}>{state.episode.content}</Text>{state.episode.authorNote?<><Text style={styles.bold}>{w[4]}</Text><Text style={styles.body}>{state.episode.authorNote}</Text></>:null}</>:<><Text style={styles.body}>{state.kind==='login'?w[0]:state.kind==='locked'?w[1]:state.kind==='unsupported'?w[2]:state.kind==='error'?t.error:w[3]}</Text>{state.kind==='login'||state.kind==='error'?<Pressable style={styles.outline} onPress={state.kind==='login'?onLogin:retry}><Text style={styles.bold}>{state.kind==='login'?w[0]:t.refresh}</Text></Pressable>:null}</>}
 {account&&state.kind!=='loading'&&state.kind!=='login'&&controls}
 </ScrollView>;
}
