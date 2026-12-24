/** Web UI source: Web-React-2/src/pages/Author/AuthorProfilePage.jsx.
 * Owner-only screen; no duplicate API endpoints or silent writes.
 * 2026-12-24: native header, account chooser, summary and menu match Web structure.
 */
import React,{useState} from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAuthorProfile} from './useAuthorProfile';
import {useAuthorProfileIncome} from './authorProfileIncome';
import {AuthorProfileHeader} from './AuthorProfileHeader';
import {AuthorProfileSwitcher} from './AuthorProfileSwitcher';
import {AuthorProfileMenu} from './AuthorProfileMenu';
import {AuthorProfileSummary} from './AuthorProfileSummary';

const text={
 km:{noPage:'គណនីនេះមិនទាន់មានទំព័រអ្នកនិពន្ធទេ។',error:'ផ្ទុកប្រវត្តិរូបអ្នកនិពន្ធមិនបាន',switch:'ប្ដូរប្រវត្តិរូប',retry:'សាកម្តងទៀត',notifications:'ការជូនដំណឹង',settings:'ការកំណត់',unsupported:'មិនទាន់មានក្នុង App'},
 en:{noPage:'This account does not have an author page.',error:'Unable to load author profile',switch:'Switch Profile',retry:'Retry',notifications:'Notifications',settings:'Settings',unsupported:'Not available in App yet'},
 zh:{noPage:'此账户尚无作者主页。',error:'无法加载作者资料',switch:'切换身份',retry:'重试',notifications:'通知',settings:'设置',unsupported:'应用暂不支持'},
 ja:{noPage:'このアカウントに作者ページはありません。',error:'作者プロフィールを読み込めません',switch:'プロフィール切り替え',retry:'再試行',notifications:'通知',settings:'設定',unsupported:'アプリでは未対応'},
 ko:{noPage:'이 계정에는 작가 페이지가 없습니다.',error:'작가 프로필을 불러오지 못했습니다',switch:'프로필 전환',retry:'다시 시도',notifications:'알림',settings:'설정',unsupported:'앱에서 아직 지원하지 않음'},
};
export function AuthorProfileScreen({account}:{account:Account}){
 const {theme,language}=useAppState();const {navigateFooter}=useNavigation();const w=text[language];
 const [switchOpen,setSwitchOpen]=useState(false);
 const profile=useAuthorProfile(account);
 const author=profile.result?.kind==='profile'?profile.result.value:null;
 const income=useAuthorProfileIncome(author?account:null);
 return <View style={{backgroundColor:theme.page,paddingHorizontal:16,paddingTop:16,paddingBottom:28}}>
  {profile.loading&&!author?<View style={{paddingHorizontal:12,paddingVertical:20,gap:13}}>
   <ActivityIndicator color={theme.icon}/>
   <View style={{height:72,width:72,borderRadius:36,backgroundColor:theme.soft}}/>
   <View style={{height:45,borderRadius:12,backgroundColor:theme.soft}}/>
  </View>:null}
  {profile.error?<View style={{padding:16,gap:10}}><Text accessibilityRole="alert" style={{fontSize:13,color:theme.danger}}>{w.error}</Text><Pressable accessibilityRole="button" onPress={profile.refresh} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:theme.link,fontWeight:'700'}}>{w.retry}</Text></Pressable></View>:null}
  {profile.result?.kind==='no-page'?<View style={{padding:16,gap:12}}><Text style={{color:theme.text,fontSize:14}}>{w.noPage}</Text><Pressable accessibilityRole="button" onPress={()=>navigateFooter('/me')}><Text style={{color:theme.link}}>{w.switch}</Text></Pressable></View>:null}
  {author?<>
   <View style={{paddingHorizontal:12,paddingTop:4,paddingBottom:16}}>
    <View style={{flexDirection:'row',justifyContent:'flex-end',gap:8,height:36}}>
     {/* Keep these visibly inactive until verified native destinations exist. */}
     <View accessibilityLabel={`${w.notifications}: ${w.unsupported}`} style={{height:36,width:36,alignItems:'center',justifyContent:'center',opacity:0.4}}><Text style={{fontSize:20,color:theme.text}}>✉</Text></View>
     <View accessibilityLabel={`${w.settings}: ${w.unsupported}`} style={{height:36,width:36,alignItems:'center',justifyContent:'center',opacity:0.4}}><Text style={{fontSize:21,color:theme.text}}>⚙</Text></View>
    </View>
    <AuthorProfileHeader author={author} onSwitch={()=>setSwitchOpen(true)}/>
    <AuthorProfileSummary summary={income.data} loading={income.loading} error={income.error} onRetry={income.refresh}/>
   </View>
   <AuthorProfileMenu/>
   <Pressable accessibilityRole="button" onPress={()=>{profile.refresh();income.refresh();}} style={{alignSelf:'center',minHeight:44,padding:12,justifyContent:'center'}}><Text style={{fontSize:12,color:theme.muted}}>{w.retry}</Text></Pressable>
   <AuthorProfileSwitcher visible={switchOpen} onClose={()=>setSwitchOpen(false)} author={author}/>
  </>:null}
 </View>;
}
