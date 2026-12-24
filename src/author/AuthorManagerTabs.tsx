/** Native tabs following StoryManagerPage.jsx horizontal pill selection. */
import React from 'react';
import {Pressable,ScrollView,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
export type ManagerTab='published'|'draft'|'deleted';
export function AuthorManagerTabs({value,items,onChange}:{value:ManagerTab;items:ReadonlyArray<{id:ManagerTab;label:string;count:number}>;onChange:(id:ManagerTab)=>void}){
 const {theme}=useAppState();
 return <View style={{backgroundColor:theme.surface,marginTop:12,borderBottomWidth:1,borderBottomColor:theme.border}}>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:12,paddingTop:12,paddingBottom:12,gap:4}}>
   {items.map(item=><Pressable key={item.id} accessibilityRole="tab" accessibilityState={{selected:value===item.id}} onPress={()=>onChange(item.id)} style={{borderRadius:25,paddingHorizontal:20,minHeight:40,alignItems:'center',justifyContent:'center',backgroundColor:value===item.id?theme.soft:'transparent'}}><Text style={{fontSize:12,color:value===item.id?theme.text:theme.muted,fontWeight:'400'}}>{item.label} {item.count}</Text></Pressable>)}
  </ScrollView>
 </View>;
}
