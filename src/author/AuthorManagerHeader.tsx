/** Web reference: StoryManagerPage.jsx header, 58px, centered title. */
import React from 'react';
import {Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
export function AuthorManagerHeader({title,backLabel,refreshLabel,busy,onBack,onRefresh}:{title:string;backLabel:string;refreshLabel:string;busy:boolean;onBack:()=>void;onRefresh:()=>void}){
 const {theme}=useAppState();
 return <View style={{height:58,backgroundColor:theme.surface,borderBottomColor:theme.border,borderBottomWidth:1,flexDirection:'row',alignItems:'center',paddingHorizontal:8}}>
  <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:22,color:theme.text}}>{'<'}</Text></Pressable>
  <Text numberOfLines={1} style={{flex:1,textAlign:'center',fontSize:15,fontWeight:'600',color:theme.text}}>{title}</Text>
  <Pressable accessibilityRole="button" accessibilityLabel={refreshLabel} disabled={busy} onPress={onRefresh} style={{width:44,height:44,alignItems:'center',justifyContent:'center',opacity:busy?0.4:1}}><Text style={{fontSize:18,color:theme.text}}>↻</Text></Pressable>
 </View>;
}
