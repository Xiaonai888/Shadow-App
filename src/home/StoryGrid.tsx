import React from 'react';
import {Image, Pressable, Text, View, StyleSheet} from 'react-native';
import type {Novel} from './catalogue';
import type {Theme, Labels} from '../ui/theme';
export function StoryGrid({items,theme,labels,onSelect}:{items:Novel[];theme:Theme;labels:Labels;onSelect:(item:Novel)=>void}) {
  return <View style={styles.grid}>{items.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.title+' · '+labels.authorOpen} onPress={()=>onSelect(item)} style={styles.card}>
    <View style={[styles.cover,{backgroundColor:theme.soft}]}>{item.cover ? <Image source={{uri:item.cover}} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={labels.cover}/> : null}</View>
    <Text numberOfLines={2} style={{color:theme.text,fontSize:13,fontWeight:'600'}}>{item.title}</Text>
    <Text numberOfLines={1} style={{color:theme.secondary,fontSize:11}}>{item.author || labels.unknownAuthor}</Text>
  </Pressable>)}</View>;
}
const styles=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-start',rowGap:16},card:{width:'33.333%',paddingHorizontal:4,gap:5},cover:{width:'100%',aspectRatio:2/3,borderRadius:8,overflow:'hidden'}});
