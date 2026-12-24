import React from 'react';
import {Image,Modal,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';
import type {MyAuthorProfile} from './authorProfileTypes';
import type {Language} from '../ui/theme';
const copy:Record<Language,{title:string;reader:string;author:string;manage:string;close:string}>={
 km:{title:'ប្ដូរប្រវត្តិរូប',reader:'អ្នកអាន',author:'អ្នកនិពន្ធ',manage:'គ្រប់គ្រងគណនី',close:'បិទ'},
 en:{title:'Switch Profile',reader:'Reader',author:'Author Page',manage:'Manage Account',close:'Close'},
 zh:{title:'切换身份',reader:'读者',author:'作者主页',manage:'管理账户',close:'关闭'},
 ja:{title:'プロフィール切り替え',reader:'読者',author:'作者ページ',manage:'アカウント管理',close:'閉じる'},
 ko:{title:'프로필 전환',reader:'독자',author:'작가 페이지',manage:'계정 관리',close:'닫기'},
};
/** Native identity chooser: existing Reader Mine and Author profile only, no auth mutation. */
export function AuthorProfileSwitcher({visible,onClose,author}:{visible:boolean;onClose:()=>void;author:MyAuthorProfile}){
 const {theme,language}=useAppState();const {navigateFooter,openMinePage}=useNavigation();const w=copy[language];
 const toReader=()=>{onClose();navigateFooter('/me');};
 const toSettings=()=>{onClose();openMinePage('settings');};
 return <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose} statusBarTranslucent>
  <View style={{flex:1,justifyContent:'center',backgroundColor:'rgba(0,0,0,0.48)',paddingHorizontal:20}}>
   <Pressable onPress={onClose} accessibilityLabel={w.close} style={{position:'absolute',top:0,left:0,right:0,bottom:0}}/>
   <View style={{borderRadius:20,backgroundColor:theme.surface,padding:16,gap:8,maxWidth:430,width:'100%',alignSelf:'center'}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:8}}>
     <Text style={{fontSize:18,fontWeight:'700',color:theme.text}}>{w.title}</Text>
     <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={w.close} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:23,color:theme.text}}>×</Text></Pressable>
    </View>
    <Pressable onPress={toReader} accessibilityRole="button" style={{minHeight:60,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:theme.border,borderRadius:12}}>
     <View style={{height:38,width:38,borderRadius:19,backgroundColor:theme.soft,alignItems:'center',justifyContent:'center'}}><Text style={{color:theme.text,fontSize:19}}>♙</Text></View>
     <Text style={{flex:1,fontSize:15,color:theme.text}}>{w.reader}</Text>
     <Text style={{color:theme.muted}}>›</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityState={{selected:true}} onPress={onClose} style={{minHeight:60,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:'#8b5cf6',borderRadius:12}}>
     <View style={{height:38,width:38,borderRadius:19,overflow:'hidden',backgroundColor:'#202638',alignItems:'center',justifyContent:'center'}}>{author.avatar?<Image source={{uri:author.avatar}} style={{height:38,width:38}}/>:<Text style={{color:'#fff',fontSize:19}}>{author.name.slice(0,1)}</Text>}</View>
     <View style={{flex:1}}><Text numberOfLines={1} style={{fontSize:15,fontWeight:'700',color:theme.text}}>{author.name}</Text><Text style={{fontSize:11,color:theme.muted}}>{w.author}</Text></View>
     <Text style={{color:'#8b5cf6',fontSize:18}}>✓</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={toSettings} style={{minHeight:48,justifyContent:'center',alignItems:'center',marginTop:5}}><Text style={{fontSize:13,color:theme.secondary}}>{w.manage}</Text></Pressable>
   </View>
  </View>
 </Modal>;
}
