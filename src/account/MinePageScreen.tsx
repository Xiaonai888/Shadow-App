/** Auth-gated Author Studio routes, using the existing MinePage navigation stack. */
import {AuthorStoriesScreen} from '../author/AuthorStoriesScreen';
import {AuthorStudioNav} from '../author/AuthorStudioNav';
import {AuthorInsightsScreen} from '../author/AuthorInsightsScreen';
import {WalletScreen} from './WalletScreen';
import React from 'react';
import {ScrollView,Text,Pressable,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAccount} from '../auth/AccountSession';
import {AuthorDashboardScreen} from '../author/AuthorDashboardScreen';
import {AuthorProfileScreen} from '../author/AuthorProfileScreen';
import {useAuthorProfile} from '../author/useAuthorProfile';
import {languages} from '../ui/theme';
import {mineTitle,type MinePage} from './mineMenu';

function AuthorGuardedPage({page,account}:{page:MinePage;account:NonNullable<ReturnType<typeof useAccount>['account']>}){
 const profile=useAuthorProfile(account);
 const {styles,t,language}=useAppState();
 const {openMinePage}=useNavigation();
 if(profile.loading)return <Text style={styles.muted}>{t.loading}</Text>;
 if(profile.error)return <Pressable style={styles.outline} onPress={profile.refresh}><Text style={styles.bold}>{t.refresh}</Text></Pressable>;
 if(profile.result?.kind!=='profile')return <Text style={styles.muted}>{t.pending}</Text>;
 if(page==='write')return <AuthorStoriesScreen key={account.accountId} account={account}/>;
 if(page==='insights')return <AuthorInsightsScreen key={account.accountId} account={account}/>;
 if(page==='dashboard')return <>
  <Pressable style={styles.outline} onPress={()=>openMinePage('write')}><Text style={styles.bold}>{mineTitle('write',language)}</Text></Pressable>
  <AuthorDashboardScreen account={account}/>
 </>;
 return <Text style={styles.muted}>{t.pending}</Text>;
}

export function MinePageScreen({page}:{page:MinePage}){
 const {account}=useAccount();
 const {styles,t,language,isDark,setIsDark,setLanguage,theme}=useAppState();
 const studio=!!account&&(page==='author'||page==='dashboard'||page==='write'||page==='insights');
 if(studio){return <View style={{flex:1,backgroundColor:theme.page}}>
  <ScrollView style={styles.fill} contentContainerStyle={{paddingBottom:28,width:'100%',maxWidth:960,alignSelf:'center'}}>
   {page==='author'?<AuthorProfileScreen account={account!}/>:
    <View style={{padding:16}}><AuthorGuardedPage key={`${account!.accountId}:${page}`} page={page} account={account!}/></View>}
  </ScrollView>
  <AuthorStudioNav active={page}/>
 </View>;}
 return <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
  {page==='wallet'?<WalletScreen/>:page==='settings'?<>
   <Pressable style={styles.outline} onPress={()=>setIsDark(v=>!v)}><Text style={styles.bold}>{isDark?t.dark:t.light}</Text></Pressable>
   <View style={styles.controls}>{languages.map(lang=><Pressable key={lang} accessibilityRole="button" accessibilityState={{selected:language===lang}} style={[styles.control,language===lang&&styles.controlSelected]} onPress={()=>setLanguage(lang)}><Text style={[styles.controlText,language===lang&&styles.controlTextSelected]}>{lang.toUpperCase()}</Text></Pressable>)}</View>
  </>:<Text style={styles.muted}>{t.pending}</Text>}
 </ScrollView>;
}
