import React from 'react';
import {View, Text, Pressable, StyleSheet} from 'react-native';
import type {Theme} from '../theme';
import {mineGuestTokens as t} from './mineGuestTokens';
export function MineReferenceCard({theme,children}:{theme:Theme;children:React.ReactNode}) {
 return <View style={[s.card,{backgroundColor:theme.surface}]}>{children}</View>;
}
export function MineReferenceHeader({children}:{children:React.ReactNode}) {
 return <View style={s.header}>{children}</View>;
}
export function MineReferenceHeaderButton({label,onPress,children}:{label:string;onPress:()=>void;children:React.ReactNode}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={s.headerButton}>{children}</Pressable>;
}
export function MineReferenceRow({theme,label,icon,onPress}:{theme:Theme;label:string;icon:React.ReactNode;onPress:()=>void}) {
 return <Pressable accessibilityRole="button" onPress={onPress} style={[s.row,{borderBottomColor:theme.border}]}><View style={[s.iconBox,{backgroundColor:theme.soft}]}>{icon}</View><Text style={[s.label,{color:theme.text}]}>{label}</Text><Text style={{color:theme.muted}}>›</Text></Pressable>;
}
const s=StyleSheet.create({card:{borderRadius:t.cardRadius,overflow:'hidden'},header:{flexDirection:'row',justifyContent:'flex-end',gap:t.headerGap},headerButton:{width:t.headerButtonSize,height:t.headerButtonSize,alignItems:'center',justifyContent:'center'},row:{minHeight:t.menuRowHeight,flexDirection:'row',alignItems:'center',paddingHorizontal:t.pagePadding,gap:t.cardGap,borderBottomWidth:StyleSheet.hairlineWidth},iconBox:{width:t.menuIconBoxSize,height:t.menuIconBoxSize,alignItems:'center',justifyContent:'center'},label:{flex:1,fontSize:t.menuFontSize}});
