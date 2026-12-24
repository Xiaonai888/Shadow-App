/** Native Web source: Web-React-2/src/pages/Author/AuthorDashboardPage.jsx hero. */
import React from 'react';
import {Image,Pressable,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useNavigation} from '../core/Navigation';

type Props={name:string;avatar?:string|null;title:string;subtitle:string;greeting:string};
export function AuthorDashboardHero({name,avatar,title,subtitle,greeting}:Props){
 const {theme}=useAppState();const {back}=useNavigation();
 return <View style={{height:245,backgroundColor:'#6940bb',paddingHorizontal:16,paddingTop:12,paddingBottom:50,overflow:'hidden'}}>
  {/* Until the actual Wing artwork is bundled, preserve geometry and use a solid fallback. */}
  <View pointerEvents="none" style={{position:'absolute',height:280,width:280,right:-100,top:-110,borderRadius:150,backgroundColor:'#8b62d0',opacity:0.38}}/>
  <View style={{height:42,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
   <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} hitSlop={8} style={{height:40,width:40,borderRadius:20,backgroundColor:'#ffffff27',alignItems:'center',justifyContent:'center'}}><Text style={{color:'#fff',fontSize:27,lineHeight:30}}>{'‹'}</Text></Pressable>
   <Text style={{fontSize:15,fontWeight:'400',color:'#fff'}}>{title}</Text>
   <View style={{width:40}}/>
  </View>
  <View style={{flexDirection:'row',gap:16,alignItems:'center',marginTop:22}}>
   <View style={{width:72,height:72,borderRadius:36,borderWidth:1,borderColor:'#fff',padding:2}}><View style={{flex:1,borderRadius:36,backgroundColor:'#2b174f',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>{avatar?<Image source={{uri:avatar}} style={{width:68,height:68}} resizeMode="cover"/>:<Text style={{color:'#fff',fontWeight:'800',fontSize:24}}>{name.slice(0,1).toUpperCase()||'A'}</Text>}</View></View>
   <View style={{flex:1,gap:3}}><Text style={{color:'#ffffffbb',fontSize:12,fontWeight:'600'}}>{greeting}</Text><Text numberOfLines={1} style={{color:'#fff',fontSize:20,fontWeight:'700'}}>{name}</Text><Text numberOfLines={2} style={{color:'#ffffffbb',fontSize:11.5,fontWeight:'500'}}>{subtitle}</Text></View>
  </View>
 </View>;
}
