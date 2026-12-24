// Native rendition of Web src/pages/Author/AuthorProfilePage.jsx.
// Private owner page only; menu flows not yet native are shown disabled, not pretend actions.
import React from 'react';
import {ActivityIndicator,Image,Pressable,Text,View} from 'react-native';
import type {Account} from '../auth/authTypes';
import type {Language} from '../ui/theme';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import {useAuthorProfile} from './useAuthorProfile';
import {useAuthorProfileIncome} from './authorProfileIncome';

const translations: Record<Language, {
 title:string; switch:string; notification:string; settings:string; diamond:string; earned:string; gift:string;
 noPage:string; failed:string; summaryFailed:string; refresh:string; unavailable:string;
 menu:ReadonlyArray<[string,string]>;
}>={
 km:{title:'ទំព័រអ្នកនិពន្ធ',switch:'ប្ដូរប្រវត្តិរូប',notification:'ការជូនដំណឹង',settings:'ការកំណត់',diamond:'Diamond',earned:'ចំណូល',gift:'Gift',noPage:'គណនីនេះមិនទាន់មានទំព័រអ្នកនិពន្ធទេ។',failed:'ផ្ទុកប្រវត្តិរូបអ្នកនិពន្ធមិនបាន',summaryFailed:'ផ្ទុកសង្ខេបអ្នកនិពន្ធមិនបាន',refresh:'ផ្ទុកឡើងវិញ',unavailable:'មិនទាន់ដំណើរការ',menu:[['ចំណូលរបស់ខ្ញុំ','ចំណូល និងព័ត៌មានដកប្រាក់'],['ប្រាក់ចំណូលពីរឿង','ស្ថានភាពទទួលប្រាក់ពីការដោះសោរឿង'],['បេសកកម្ម','ភារកិច្ច និងរង្វាន់អ្នកបង្កើត'],['អត្ថប្រយោជន៍អ្នកនិពន្ធ','កម្មវិធី និងការគាំទ្រអ្នកបង្កើត'],['Auto Post','Automatic social media publishing'],['ការពារមតិយោបល់','ពាក្យដែលបានបិទ និងមតិដែលបានលាក់'],['ធុងសំរាម','ស្ដាររឿងដែលបានលុបក្នុងរយៈពេល 30 ថ្ងៃ']]},
 en:{title:'Author Page',switch:'Switch Profile',notification:'Notifications',settings:'Settings',diamond:'Diamond',earned:'Earned',gift:'Gift',noPage:'This account does not have an author page.',failed:'Failed to load author profile',summaryFailed:'Failed to load author summary',refresh:'Refresh',unavailable:'Not available yet',menu:[['My Income','Earnings and payout details'],['Story Payout','Paid story earnings and payout status'],['Quest','Tasks and creator rewards'],['Author Benefits','Creator programs and support'],['Auto Post','Automatic social media publishing'],['Comment Protection','Blocked words and hidden comments'],['Trash','Restore deleted stories within 30 days']]},
 zh:{title:'作者主页',switch:'切换身份',notification:'通知',settings:'设置',diamond:'Diamond',earned:'已赚取',gift:'Gift',noPage:'此账号尚无作者主页。',failed:'加载作者资料失败',summaryFailed:'加载作者摘要失败',refresh:'刷新',unavailable:'暂不可用',menu:[['我的收入','收益与提现详情'],['故事收益付款','付费故事收入与付款状态'],['任务','任务与创作者奖励'],['作者权益','创作者计划与支持'],['Auto Post','Automatic social media publishing'],['评论保护','屏蔽词和隐藏评论'],['回收站','30 天内恢复已删除故事']]},
 ja:{title:'作者ページ',switch:'プロフィール切り替え',notification:'通知',settings:'設定',diamond:'Diamond',earned:'収益',gift:'Gift',noPage:'このアカウントには作者ページがありません。',failed:'作者プロフィールの読み込みに失敗しました',summaryFailed:'作者サマリーの読み込みに失敗しました',refresh:'更新',unavailable:'未対応',menu:[['収益','収益と支払いの詳細'],['ストーリー収益の支払い','有料ストーリー収益と支払い状況'],['クエスト','タスクとクリエイター報酬'],['作者特典','クリエイタープログラムとサポート'],['Auto Post','Automatic social media publishing'],['コメント保護','ブロックした単語と非表示コメント'],['ゴミ箱','削除した作品を30日以内に復元']]},
 ko:{title:'작가 페이지',switch:'프로필 전환',notification:'알림',settings:'설정',diamond:'Diamond',earned:'수익',gift:'Gift',noPage:'이 계정에는 작가 페이지가 없습니다.',failed:'작가 프로필을 불러오지 못했습니다',summaryFailed:'작가 요약을 불러오지 못했습니다',refresh:'새로고침',unavailable:'아직 지원되지 않음',menu:[['내 수익','수익 및 지급 상세'],['스토리 수익 지급','유료 스토리 수익 및 지급 상태'],['퀘스트','과제 및 크리에이터 보상'],['작가 혜택','크리에이터 프로그램 및 지원'],['Auto Post','Automatic social media publishing'],['댓글 보호','차단 단어 및 숨긴 댓글'],['휴지통','삭제한 작품을 30일 이내 복원']]},
};
const menuIcons=['▥','＄','♢','♛','♧','♢','▤'];
const formatNumber=(value:number,language:string)=>new Intl.NumberFormat(language==='km'?'km-KH':language,{maximumFractionDigits:2}).format(value);
const formatMoney=(value:number,language:string)=>new Intl.NumberFormat(language==='km'?'en-US':language,{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);

export function AuthorProfileScreen({account}:{account:Account}){
 const {theme,language}=useAppState();const {navigateFooter}=useNavigation();const w=translations[language];
 const profile=useAuthorProfile(account);const data=profile.result?.kind==='profile'?profile.result.value:null;
 const income=useAuthorProfileIncome(data?account:null);
 const firstLetter=(data?.name||'A').slice(0,1).toUpperCase();
 const stats:[string,string][]=[
  [income.data?formatNumber(income.data.todayDiamonds,language):'—',w.diamond],
  [income.data?formatMoney(income.data.thisMonthUsd,language):'—',w.earned],
  [income.data?formatNumber(income.data.totalGifts,language):'—',w.gift],
 ];
 return <View style={{backgroundColor:theme.page,paddingHorizontal:16,paddingTop:16,paddingBottom:28}}>
  {profile.loading?<View style={{padding:28,gap:20}}><ActivityIndicator color={theme.icon}/><View style={{height:72,width:72,borderRadius:36,backgroundColor:theme.soft}}/><View style={{height:48,backgroundColor:theme.soft,borderRadius:12}}/></View>:null}
  {profile.error?<View style={{padding:16,gap:12}}><Text accessibilityRole="alert" style={{color:theme.danger}}>{w.failed}</Text><Pressable accessibilityRole="button" onPress={profile.refresh}><Text style={{fontSize:14,color:theme.text,fontWeight:'700'}}>{w.refresh}</Text></Pressable></View>:null}
  {profile.result?.kind==='no-page'?<View style={{padding:16,gap:16}}><Text style={{color:theme.text,fontSize:14}}>{w.noPage}</Text><Pressable onPress={()=>navigateFooter('/me')} accessibilityRole="button"><Text style={{color:theme.link}}>{w.switch}</Text></Pressable></View>:null}
  {data?<>
    <View style={{paddingHorizontal:12,paddingTop:4,paddingBottom:16}}>
     <View style={{flexDirection:'row',justifyContent:'flex-end',gap:10,height:36}}>
      {/* Web controls: notifications and author settings. Their native routes are not available yet. */}
      <View accessibilityLabel={`${w.notification}: ${w.unavailable}`} style={{width:36,height:36,alignItems:'center',justifyContent:'center',opacity:0.35}}><Text style={{fontSize:20,color:theme.text}}>✉</Text></View>
      <View accessibilityLabel={`${w.settings}: ${w.unavailable}`} style={{width:36,height:36,alignItems:'center',justifyContent:'center',opacity:0.35}}><Text style={{fontSize:21,color:theme.text}}>⚙</Text></View>
     </View>
     <View style={{flexDirection:'row',alignItems:'center',gap:16,marginTop:12}}>
      <View style={{height:72,width:72,borderRadius:36,backgroundColor:'#202638',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
       {data.avatar?<Image source={{uri:data.avatar}} accessibilityLabel={data.name} style={{width:72,height:72}} resizeMode="cover"/>:<Text style={{color:'#fff',fontSize:26,fontWeight:'800'}}>{firstLetter}</Text>}
      </View>
      <View style={{flex:1,paddingTop:6}}><Text numberOfLines={1} style={{fontSize:21,fontWeight:'800',color:theme.text}}>{data.name}</Text>
       <Pressable accessibilityRole="button" onPress={()=>navigateFooter('/me')} style={{flexDirection:'row',alignItems:'center',gap:5,marginTop:5,minHeight:24}}><Text style={{fontSize:12,color:theme.muted}}>{w.switch} ⌄</Text></Pressable>
      </View>
     </View>
     <View style={{marginTop:16,flexDirection:'row',paddingHorizontal:8,paddingVertical:4}}>
      {stats.map(([value,label],i)=><View key={label} style={{flex:1,alignItems:'center',paddingHorizontal:5,borderRightWidth:i<2?1:0,borderRightColor:theme.border}}><Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:15,fontWeight:'800',color:theme.text}}>{value}</Text><Text numberOfLines={1} style={{marginTop:4,fontSize:10.5,color:theme.muted}}>{label}</Text></View>)}
     </View>
     {income.loading?<ActivityIndicator size="small" color={theme.icon} style={{marginTop:8}}/>:null}
     {income.error?<Pressable accessibilityRole="button" onPress={income.refresh} style={{marginTop:10}}><Text style={{fontSize:12,color:theme.danger}}>{w.summaryFailed} · {w.refresh}</Text></Pressable>:null}
    </View>
    <View style={{marginTop:8,borderRadius:14,overflow:'hidden',backgroundColor:theme.surface}}>
     {w.menu.map(([title,subtitle],i)=><View key={i} accessibilityLabel={`${title}: ${w.unavailable}`} style={{minHeight:65,paddingHorizontal:16,paddingVertical:13,flexDirection:'row',alignItems:'center',gap:12,opacity:0.68,borderBottomWidth:i<w.menu.length-1?1:0,borderBottomColor:theme.border}}>
      <View style={{width:36,alignItems:'center'}}><Text style={{color:theme.text,fontSize:19}}>{menuIcons[i]}</Text></View>
      <View style={{flex:1,gap:4}}><Text numberOfLines={1} style={{fontSize:13.5,color:theme.text}}>{title}</Text><Text numberOfLines={1} style={{fontSize:11.5,color:theme.muted}}>{subtitle}</Text></View>
      <Text style={{fontSize:11,color:theme.muted}}>›</Text>
     </View>)}
    </View>
    <Pressable accessibilityRole="button" onPress={()=>{profile.refresh();income.refresh();}} style={{alignSelf:'center',padding:14,marginTop:8}}><Text style={{fontSize:12,color:theme.muted}}>{w.refresh}</Text></Pressable>
  </>:null}
 </View>;
}
