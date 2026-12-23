import {AuthorStoriesScreen} from '../author/AuthorStoriesScreen';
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
function AuthorDestination({page,account}:{page:MinePage;account:NonNullable<ReturnType<typeof useAccount>['account']>}){
 const p=useAuthorProfile(account);const {styles,t,language}=useAppState();const {openMinePage}=useNavigation();
 if(p.loading)return <Text style={styles.muted}>{t.loading}</Text>;
 if(p.error)return <Pressable style={styles.outline} onPress={p.refresh}><Text style={styles.bold}>{t.refresh}</Text></Pressable>;
 if(p.result?.kind!=='profile')return <Text style={styles.muted}>{t.pending}</Text>;
 if(page==='author')return <AuthorProfileScreen account={account}/>;
 if(page==='write')return <AuthorStoriesScreen key={account.accountId} account={account}/>;
 if(page==='dashboard')return <><Pressable style={styles.outline} onPress={()=>openMinePage('write')}><Text style={styles.bold}>{mineTitle('write',language)}</Text></Pressable><AuthorDashboardScreen account={account}/></>;
 return <Text style={styles.muted}>{t.pending}</Text>;
}
export function MinePageScreen({page}:{page:MinePage}){
 const {account}=useAccount();const {styles,t,language,isDark,setIsDark,setLanguage}=useAppState();
 return <ScrollView style={styles.fill} contentContainerStyle={styles.content}>{page==='wallet'?<WalletScreen/>:page==='settings'?<><Pressable style={styles.outline} onPress={()=>setIsDark(v=>!v)}><Text style={styles.bold}>{isDark?t.dark:t.light}</Text></Pressable><View style={styles.controls}>{languages.map(lang=><Pressable key={lang} accessibilityRole="button" accessibilityState={{selected:language===lang}} style={[styles.control,language===lang&&styles.controlSelected]} onPress={()=>setLanguage(lang)}><Text style={[styles.controlText,language===lang&&styles.controlTextSelected]}>{lang.toUpperCase()}</Text></Pressable>)}</View></>:account&&['author','dashboard','write'].includes(page)?<AuthorDestination key={account.accountId} page={page} account={account}/>:<Text style={styles.muted}>{t.pending}</Text>}</ScrollView>;
}
