/**
 * Author Studio native bottom navigation.
 * Web reference: src/components/AuthorStudioBottomNav.jsx @ 28e1a8518d48ccf1bf20c464fe2c096d1b395609.
 * App reference: main @ ae0ab1d54036366fbe5e788e9b199bd983c23dd5.
 * Create remains disabled until the real authorized editor flow is implemented.
 * All enabled destinations use existing native navigation; no new network calls.
 */
import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {MinePage} from '../account/mineMenu';
import type {Language} from '../ui/theme';

type NavKey='dashboard'|'write'|'create'|'insights'|'author';
const labels:Record<Language,Record<NavKey,string>>={
 km:{dashboard:'ផ្ទាំងគ្រប់គ្រង',write:'រឿង',create:'បង្កើតរឿង',insights:'ស្ថិតិ',author:'ប្រវត្តិរូប'},
 en:{dashboard:'Dashboard',write:'Stories',create:'Create Story',insights:'Insights',author:'Profile'},
 zh:{dashboard:'控制台',write:'作品',create:'创建故事',insights:'数据',author:'资料'},
 ja:{dashboard:'ダッシュボード',write:'作品',create:'作品を作成',insights:'インサイト',author:'プロフィール'},
 ko:{dashboard:'대시보드',write:'작품',create:'작품 만들기',insights:'인사이트',author:'프로필'},
};
const unavailable:Record<Language,string>={km:'មិនទាន់អាចបង្កើតរឿងក្នុង App',en:'Creating stories is not available in App yet',zh:'应用暂不支持创建作品',ja:'アプリでは作成機能がまだ利用できません',ko:'앱에서 아직 작품을 만들 수 없습니다'};
const destinations:ReadonlyArray<NavKey>=['dashboard','write','create','insights','author'];
const glyphs:Record<NavKey,string>={dashboard:'⌂',write:'▤',create:'✎',insights:'▥',author:'♙'};

export function AuthorStudioNav({active}:{active:MinePage}){
 const {language,theme}=useAppState();
 const {openMinePage}=useNavigation();
 const copy=labels[language];
 return <View accessibilityLabel="Author Studio navigation" style={{minHeight:62,flexDirection:'row',alignItems:'center',paddingHorizontal:8,backgroundColor:theme.elevated,borderTopWidth:1,borderTopColor:theme.border}}>
  {destinations.map(item=>{
   const isCreate=item==='create';
   const selected=item===active;
   const color=isCreate?theme.muted:selected?'#6D4AFF':theme.secondary;
   return <Pressable
    key={item}
    accessibilityRole="tab"
    accessibilityLabel={isCreate?`${copy[item]}. ${unavailable[language]}`:copy[item]}
    accessibilityState={{selected,disabled:isCreate}}
    disabled={isCreate}
    onPress={()=>{if(!isCreate)openMinePage(item);}}
    style={{flex:1,minWidth:0,minHeight:58,justifyContent:'center',alignItems:'center',gap:4,opacity:isCreate?0.53:1}}
   >
    {isCreate?
     <View style={{width:54,height:54,borderRadius:27,alignItems:'center',justifyContent:'center',backgroundColor:theme.soft,borderColor:theme.page,borderWidth:5,marginTop:-13,marginBottom:-4}}>
      <Text style={{fontSize:26,color:theme.muted}}>{glyphs[item]}</Text>
     </View>:
     <Text style={{fontSize:23,lineHeight:25,fontWeight:selected?'700':'400',color}}>{glyphs[item]}</Text>}
    {!isCreate?<Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82} style={{fontSize:9.5,fontWeight:'700',color,textAlign:'center'}}>{copy[item]}</Text>:null}
   </Pressable>;
  })}
 </View>;
}
