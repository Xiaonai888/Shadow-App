// Web source: src/components/AuthorStudioBottomNav.jsx (four tabs + create).
// Unsupported author Create/Insights routes are visibly disabled, not fake navigation.
import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {MinePage} from '../account/mineMenu';
import type {Language} from '../ui/theme';

const words:Record<Language,[string,string,string,string,string]>={
 km:['ផ្ទាំងគ្រប់គ្រង','រឿង','បង្កើតរឿង','ស្ថិតិ','ប្រវត្តិរូប'],
 en:['Dashboard','Stories','Create Story','Insights','Profile'],
 zh:['控制台','作品','创建故事','数据','资料'],
 ja:['ダッシュボード','作品','作品を作成','インサイト','プロフィール'],
 ko:['대시보드','작품','작품 만들기','인사이트','프로필'],
};
const routes:ReadonlyArray<MinePage|null>=['dashboard','write',null,null,'author'];
const icons=['⌂','▤','✎','▥','♙'];
export function AuthorStudioNav({active}:{active:MinePage}){
 const {language,theme}=useAppState();const {openMinePage}=useNavigation();
 const labels=words[language];
 return <View accessibilityLabel="Author Studio navigation" style={{flexDirection:'row',minHeight:62,alignItems:'center',paddingHorizontal:8,backgroundColor:theme.elevated,borderTopColor:theme.border,borderTopWidth:1}}>
  {routes.map((destination,i)=>{
   const selected=destination===active;
   const disabled=!destination;
   const color=disabled?theme.muted:selected?'#6d4aff':theme.secondary;
   return <Pressable key={i} accessibilityRole="tab" accessibilityLabel={labels[i]} accessibilityState={{selected,disabled}} disabled={disabled} onPress={()=>destination&&openMinePage(destination)} style={{flex:1,minHeight:55,alignItems:'center',justifyContent:'center',gap:2,opacity:disabled?0.42:1}}>
     <View style={i===2?{height:43,width:43,marginTop:-13,borderRadius:24,backgroundColor:theme.soft,alignItems:'center',justifyContent:'center'}:undefined}>
      <Text style={{fontSize:i===2?27:24,color,fontWeight:selected?'800':'400'}}>{icons[i]}</Text>
     </View>
     <Text numberOfLines={1} style={{fontSize:9.5,fontWeight:'700',color}}>{labels[i]}</Text>
   </Pressable>;
  })}
 </View>;
}
