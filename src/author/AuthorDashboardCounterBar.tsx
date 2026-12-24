/** Four native summary stats matching Web AuthorDashboardPage StatItem. */
import React from 'react';
import {Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {shortCount} from './AuthorStoryCard';
export type Counter={label:string;value:number;symbol:string};
export function AuthorDashboardCounterBar({items}:{items:readonly Counter[]}){
 const {theme}=useAppState();
 return <View style={{flexDirection:'row',backgroundColor:theme.surface,borderRadius:12,paddingHorizontal:4,paddingVertical:14}}>{items.map((item,i)=><View key={i} style={{flex:1,alignItems:'center',paddingHorizontal:2,borderRightWidth:i===items.length-1?0:1,borderRightColor:theme.border,gap:5}}><Text style={{fontSize:17,color:'#8a5ce6'}}>{item.symbol}</Text><Text numberOfLines={1} style={{fontSize:17,fontWeight:'900',color:theme.text}}>{shortCount(item.value)}</Text><Text numberOfLines={1} style={{fontSize:9,fontWeight:'700',color:theme.muted}}>{item.label}</Text></View>)}</View>;
}
