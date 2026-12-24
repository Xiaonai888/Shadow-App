import React from 'react';
import {Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {Language} from '../ui/theme';
/** Ordered exactly as Web AuthorProfilePage MENU_ITEMS; native destination screens deferred. */
const labels:Record<Language,ReadonlyArray<[string,string]>>={
 km:[['ចំណូលរបស់ខ្ញុំ','ចំណូល និងព័ត៌មានដកប្រាក់'],['ប្រាក់ចំណូលពីរឿង','ស្ថានភាពទទួលប្រាក់ពីការដោះសោរឿង'],['បេសកកម្ម','ភារកិច្ច និងរង្វាន់អ្នកបង្កើត'],['អត្ថប្រយោជន៍អ្នកនិពន្ធ','កម្មវិធី និងការគាំទ្រអ្នកបង្កើត'],['Auto Post','Automatic social media publishing'],['ការពារមតិយោបល់','ពាក្យដែលបានបិទ និងមតិដែលបានលាក់'],['ធុងសំរាម','ស្ដាររឿងដែលបានលុបក្នុងរយៈពេល 30 ថ្ងៃ']],
 en:[['My Income','Earnings and payout details'],['Story Payout','Paid story earnings and payout status'],['Quest','Tasks and creator rewards'],['Author Benefits','Creator programs and support'],['Auto Post','Automatic social media publishing'],['Comment Protection','Blocked words and hidden comments'],['Trash','Restore deleted stories within 30 days']],
 zh:[['我的收入','收益与提现详情'],['故事收益付款','付费故事收入与付款状态'],['任务','任务与创作者奖励'],['作者权益','创作者计划与支持'],['Auto Post','Automatic social media publishing'],['评论保护','屏蔽词和隐藏评论'],['回收站','30天内恢复已删除作品']],
 ja:[['収益','収益と支払いの詳細'],['作品収益支払い','有料作品の支払い状況'],['クエスト','タスクと報酬'],['作者特典','クリエイター向けサポート'],['Auto Post','Automatic social media publishing'],['コメント保護','ブロック語句と非表示コメント'],['ゴミ箱','30日以内に削除した作品を復元']],
 ko:[['내 수입','수익 및 지급 상세'],['스토리 지급','유료 스토리 지급 상태'],['퀘스트','과제와 보상'],['작가 혜택','크리에이터 지원'],['Auto Post','Automatic social media publishing'],['댓글 보호','차단 단어 및 숨긴 댓글'],['휴지통','30일 이내 삭제된 스토리 복원']],
};
const symbols=['↗','$','♢','♛','◇','⬡','▤'];
export function AuthorProfileMenu(){
 const {theme,language}=useAppState();const items=labels[language];
 return <View style={{marginTop:8,borderRadius:14,overflow:'hidden',backgroundColor:theme.surface}}>
  {items.map(([name,detail],i)=><View key={i} accessibilityLabel={`${name} — ${language==='km'?'មិនទាន់មានក្នុង App':'Not yet available in App'}`} style={{minHeight:65,paddingHorizontal:16,paddingVertical:13,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:i===items.length-1?0:1,borderBottomColor:theme.border,opacity:0.65}}>
   <View style={{width:36,height:36,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:19,color:theme.text}}>{symbols[i]}</Text></View>
   <View style={{flex:1,gap:3}}><Text numberOfLines={1} style={{fontSize:13.5,color:theme.text}}>{name}</Text><Text numberOfLines={1} style={{fontSize:11.5,color:theme.muted}}>{detail}</Text></View>
   <Text style={{fontSize:12,color:theme.muted}}>›</Text>
  </View>)}
 </View>;
}
