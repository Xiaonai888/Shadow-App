/** Existing dashboard overview fields (lifetime likes/comments, monthly gift total). */
import React from 'react';
import {Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {shortCount} from './AuthorStoryCard';

type Props={heading:string;allTime:string;likesLabel:string;commentsLabel:string;giftsLabel:string;likes:number;comments:number;gifts:number};
export function AuthorInsightsEngagement({heading,allTime,likesLabel,commentsLabel,giftsLabel,likes,comments,gifts}:Props){
 const {theme}=useAppState();
 const items=[{key:'likes',icon:'♡',label:likesLabel,value:likes},{key:'comments',icon:'▢',label:commentsLabel,value:comments},{key:'gifts',icon:'♢',label:giftsLabel,value:gifts}];
 return <View style={{borderRadius:14,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,padding:16,gap:18}}>
  <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}>
   <Text style={{flex:1,color:theme.text,fontSize:15,fontWeight:'700'}}>{heading}</Text>
   <Text style={{color:theme.muted,fontSize:9}}>{allTime}</Text>
  </View>
  <View style={{flexDirection:'row'}}>{items.map((item,i)=><View key={item.key} style={{flex:1,alignItems:'center',gap:5,borderLeftWidth:i?1:0,borderLeftColor:theme.border}}>
   <Text style={{color:'#7C4DFF',fontSize:21}}>{item.icon}</Text>
   <Text style={{color:theme.text,fontSize:17,fontWeight:'700'}}>{shortCount(item.value)}</Text>
   <Text numberOfLines={1} style={{color:theme.muted,fontSize:9}}>{item.label}</Text>
  </View>)}</View>
 </View>;
}
