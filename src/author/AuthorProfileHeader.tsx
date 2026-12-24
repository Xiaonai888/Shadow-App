import React from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {MyAuthorProfile} from './authorProfileTypes';

/** Web reference: AuthorProfilePage.jsx, 72px avatar / 21px heading / profile switcher. */
export function AuthorProfileHeader({author,onSwitch}:{author:MyAuthorProfile;onSwitch:()=>void}){
 const {theme,language}=useAppState();
 const {openPublicAuthor}=useNavigation();
 const canOpen=/^[a-z0-9_]{1,60}$/i.test(author.username);
 const label={km:'ប្ដូរប្រវត្តិរូប',en:'Switch Profile',zh:'切换身份',ja:'プロフィール切り替え',ko:'프로필 전환'}[language];
 const openPage=()=>{if(canOpen)openPublicAuthor(author.username);};
 return <View style={{flexDirection:'row',alignItems:'center',gap:16,marginTop:12}}>
  <Pressable accessibilityRole="button" accessibilityLabel={author.name} accessibilityState={{disabled:!canOpen}} disabled={!canOpen} onPress={openPage} style={{height:72,width:72,borderRadius:36,overflow:'hidden',backgroundColor:'#202638',alignItems:'center',justifyContent:'center'}}>
   {author.avatar?<Image source={{uri:author.avatar}} resizeMode="cover" style={{width:72,height:72}} accessibilityLabel={author.name}/>:
    <Text style={{fontSize:26,fontWeight:'800',color:'#fff'}}>{author.name.slice(0,1).toUpperCase()}</Text>}
  </Pressable>
  <View style={{flex:1,minWidth:0,paddingTop:5}}>
   <Pressable accessibilityRole="button" accessibilityState={{disabled:!canOpen}} disabled={!canOpen} onPress={openPage}>
    <Text numberOfLines={1} style={{fontSize:21,fontWeight:'800',color:theme.text}}>{author.name}</Text>
   </Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onSwitch} style={{minHeight:34,flexDirection:'row',alignItems:'center',gap:6,alignSelf:'flex-start'}}>
    <Text style={{fontSize:12,color:theme.muted}}>{label}</Text>
    <Text style={{fontSize:11,color:theme.muted}}>⌄</Text>
   </Pressable>
  </View>
 </View>;
}
