import React,{useState} from 'react';
import {ScrollView,Text,View,Pressable,ActivityIndicator} from 'react-native';
import {useAppState} from '../core/AppState';
import type {Account} from '../auth/authTypes';
import {useProgressWriter} from './useProgressWriter';
import {useNavigation} from '../core/Navigation';
import {useEpisodeNeighbors} from './useEpisodeNeighbors';
import {useQualifiedView} from './useQualifiedView';
import {useEpisodeRead} from './useEpisodeRead';
import {useReaderPreferences} from './useReaderPreferences';
import {ReaderPreferencePanel} from './ReaderPreferencePanel';
import {NovelTextContent} from './NovelTextContent';
import {MangaEpisodeContent} from './MangaEpisodeContent';
import {ChatEpisodeContent} from './ChatEpisodeContent';
import {readerPalette} from './readerPreferences';
const labels={km:['ចូលគណនីដើម្បីអាន','ភាគនេះជាប់សោ','ទម្រង់នេះមិនទាន់គាំទ្រ','មិនអាចបើកភាគនេះ','ចំណាំអ្នកនិពន្ធ','ការកំណត់ការអាន','មិនមានទំព័ររូបភាព'],en:['Sign in to read','Episode locked','Content format not supported yet','Episode unavailable','Author note','Reading settings','No manga pages'],zh:['登录后阅读','章节已锁定','暂不支持此格式','章节不可用','作者的话','阅读设置','没有漫画页面'],ja:['ログインして読む','ロックされた話','未対応の形式','閲覧できません','作者コメント','読書設定','漫画ページがありません'],ko:['로그인 후 읽기','잠긴 회차','지원하지 않는 형식','회차를 읽을 수 없습니다','작가의 말','읽기 설정','만화 페이지가 없습니다']};
export function EpisodeReaderScreen({account,storyId,episodeId,onLogin}:{account:Account|null;storyId:string;episodeId:string;onLogin:()=>void}){
 const {switchEpisode}=useNavigation();const neighbors=useEpisodeNeighbors(storyId,episodeId,!!account);
 const {theme,styles,t,language}=useAppState();const {state,retry}=useEpisodeRead(account,storyId,episodeId);const prefs=useReaderPreferences();const [settings,setSettings]=useState(false);const w=labels[language];
 const episode=state.kind==='ready'?state.episode:null;
 const gate=useProgressWriter(account,episode);const observeView=useQualifiedView(account,episode?.format===undefined||episode.format==='novel'?episode:null);
 const palette=readerPalette[prefs.value.color];const reading=!!episode;const ink=reading?{color:palette.text}:{};
 const navLabels={km:['ភាគមុន','ភាគបន្ទាប់'],en:['Previous episode','Next episode'],zh:['上一章','下一章'],ja:['前の話','次の話'],ko:['이전 회차','다음 회차']}[language];
 const progress=(value:number)=>{if(settings||!episode)return;observeView(value);if(gate){gate.observe(value);void gate.flush().catch(()=>{});}};
 const controls=<View style={{flexDirection:'row',justifyContent:'space-between',gap:12}}>{[neighbors.previous,neighbors.next].map((item,i)=><Pressable key={i} accessibilityRole="button" accessibilityState={{disabled:!item}} disabled={!item} style={[styles.outline,reading&&episode?.format!=='manga'&&{borderColor:palette.text},!item&&{opacity:0.35}]} onPress={()=>{if(item)switchEpisode(storyId,item.id)}}><Text style={[styles.bold,episode?.format==='manga'?{color:'#111827'}:ink]}>{navLabels[i]}</Text></Pressable>)}</View>;
 const header=episode?<View style={[styles.content,{gap:8}]}><Text style={[styles.muted,episode.format==='manga'?{color:'#555'}:ink]}>{episode.storyTitle}</Text><Text style={[styles.heading,episode.format==='manga'?{color:'#111827'}:ink]}>{episode.title}</Text>{episode.format!=='manga'&&<Pressable accessibilityRole="button" accessibilityState={{expanded:settings}} onPress={()=>setSettings(x=>!x)} style={[styles.outline,{borderColor:palette.text}]}><Text style={[styles.bold,ink]}>{w[5]}</Text></Pressable>}{settings&&episode.format!=='manga'&&<ReaderPreferencePanel {...prefs} language={language}/>}</View>:<View/>;
 if(episode?.format==='manga'&&episode.pages){return <MangaEpisodeContent pages={episode.pages} onProgress={progress} emptyLabel={w[6]} header={header} footer={<View style={styles.content}>{controls}</View>}/>;}
 return <ScrollView scrollEventThrottle={250} onScroll={e=>{if(!episode||episode.format==='chat_story')return;const {contentOffset,contentSize,layoutMeasurement}=e.nativeEvent;const range=contentSize.height-layoutMeasurement.height;if(range>0&&contentOffset.y>0)progress(100*contentOffset.y/range);}} key={episodeId} style={[styles.fill,reading&&{backgroundColor:palette.background}]} contentContainerStyle={styles.content}>
 {state.kind==='loading'?<ActivityIndicator color={theme.icon}/>:episode?<>{header}{episode.format==='chat_story'&&episode.chat?<ChatEpisodeContent doc={episode.chat} language={language} preferences={prefs.value} onProgress={progress}/>:<NovelTextContent content={episode.content} preferences={prefs.value} unsupportedLabel={w[2]}/>}{episode.authorNote?<><Text style={[styles.bold,ink]}>{w[4]}</Text><Text style={[styles.body,ink]}>{episode.authorNote}</Text></>:null}</>:<><Text style={styles.body}>{state.kind==='login'?w[0]:state.kind==='locked'?w[1]:state.kind==='unsupported'?w[2]:state.kind==='error'?t.error:w[3]}</Text>{state.kind==='login'||state.kind==='error'?<Pressable style={styles.outline} onPress={state.kind==='login'?onLogin:retry}><Text style={styles.bold}>{state.kind==='login'?w[0]:t.refresh}</Text></Pressable>:null}</>}
 {account&&state.kind!=='loading'&&state.kind!=='login'&&controls}
 </ScrollView>;
}
