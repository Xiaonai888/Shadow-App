import React, {useState} from 'react';
import {AuthorDashboardScreen} from './AuthorDashboardScreen';
import {ActivityIndicator, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import type {Account} from '../auth/authTypes';
import {useAppState} from '../core/AppState';
import type {Language} from '../ui/theme';
import {useAuthorProfile} from './useAuthorProfile';

const words: Record<Language, {
  title: string; stories: string; followers: string; retry: string;
  noPage: string; failed: string; loading: string; status: string;
}> = {
  km: {title:'ទំព័រអ្នកនិពន្ធ',stories:'រឿង',followers:'អ្នកតាមដាន',retry:'ផ្ទុកឡើងវិញ',noPage:'គណនីនេះមិនទាន់មានទំព័រអ្នកនិពន្ធទេ។',failed:'មិនអាចផ្ទុកទំព័រអ្នកនិពន្ធបាន។',loading:'កំពុងផ្ទុកទំព័រអ្នកនិពន្ធ',status:'ស្ថានភាព'},
  en: {title:'Author Page',stories:'Stories',followers:'Followers',retry:'Refresh',noPage:'This account does not have an author page.',failed:'Could not load your author page.',loading:'Loading author page',status:'Status'},
  zh: {title:'作者主页',stories:'作品',followers:'关注者',retry:'刷新',noPage:'此账号尚无作者主页。',failed:'无法加载作者主页。',loading:'正在加载作者主页',status:'状态'},
  ja: {title:'作者ページ',stories:'作品',followers:'フォロワー',retry:'更新',noPage:'このアカウントには作者ページがありません。',failed:'作者ページを読み込めません。',loading:'作者ページを読み込み中',status:'状態'},
  ko: {title:'작가 페이지',stories:'작품',followers:'팔로워',retry:'새로고침',noPage:'이 계정에는 작가 페이지가 없습니다.',failed:'작가 페이지를 불러올 수 없습니다.',loading:'작가 페이지 불러오는 중',status:'상태'},
};

export function AuthorProfileScreen({account}: {account: Account}) {
  const {language, theme, styles} = useAppState();
  const w = words[language];
  const profile = useAuthorProfile(account);
  const [dashboardOpen,setDashboardOpen]=useState(false);
  const dashboardLabel={km:"ផ្ទាំងគ្រប់គ្រង",en:"Dashboard",zh:"仪表板",ja:"ダッシュボード",ko:"대시보드"}[language];
  const data = profile.result?.kind === 'profile' ? profile.result.value : null;

  return <View style={[styles.panel, {gap: 12}]}>
    <Text style={styles.heading}>{w.title}</Text>
    {profile.loading && <ActivityIndicator accessibilityLabel={w.loading} color={theme.icon}/>}
    {profile.error && <Text accessibilityRole="alert" style={{color:theme.danger}}>{w.failed}</Text>}
    {profile.result?.kind === 'no-page' && <Text style={styles.muted}>{w.noPage}</Text>}
    {data && <>
      {data.cover ? <Image accessibilityLabel={w.title} source={{uri:data.cover}} style={s.cover} resizeMode="cover"/> : null}
      <View style={s.identity}>
        {data.avatar ? <Image source={{uri:data.avatar}} style={s.avatar}/> : <View style={[s.avatar,{backgroundColor:theme.soft}]} />}
        <View style={{flex:1}}>
          <Text style={styles.heading}>{data.name}</Text>
          {data.username ? <Text style={styles.muted}>@{data.username}</Text> : null}
        </View>
      </View>
      {data.bio ? <Text style={styles.body}>{data.bio}</Text> : null}
      <View style={s.counters}>
        <View style={s.counter}><Text style={styles.bold}>{data.storyCount.toLocaleString()}</Text><Text style={styles.muted}>{w.stories}</Text></View>
        <View style={s.counter}><Text style={styles.bold}>{data.followerCount.toLocaleString()}</Text><Text style={styles.muted}>{w.followers}</Text></View>
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:dashboardOpen}} style={styles.outline} onPress={()=>setDashboardOpen(v=>!v)}><Text style={styles.bold}>{dashboardLabel} {dashboardOpen?"−":"+"}</Text></Pressable>
      {dashboardOpen&&<AuthorDashboardScreen key={account.accountId} account={account}/>}
      {data.status ? <Text style={styles.muted}>{w.status}: {data.status}</Text> : null}
    </>}
    {!profile.loading && <Pressable accessibilityRole="button" style={styles.outline} onPress={profile.refresh}><Text style={styles.bold}>{w.retry}</Text></Pressable>}
  </View>;
}

const s = StyleSheet.create({
  cover:{width:'100%',height:128,borderRadius:12},
  identity:{flexDirection:'row',alignItems:'center',gap:12},
  avatar:{width:72,height:72,borderRadius:36},
  counters:{flexDirection:'row',justifyContent:'space-around',paddingVertical:10},
  counter:{alignItems:'center',gap:4,flex:1},
});
