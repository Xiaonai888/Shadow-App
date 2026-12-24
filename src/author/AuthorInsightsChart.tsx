/** Web InsightsChart native equivalent. Uses React Native Views, no svg/dependency/API. */
import React,{useState} from 'react';
import {Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import type {DashboardDay} from './authorDashboardTypes';

type Props={series:readonly DashboardDay[];label:string;start:string;middle:string;end:string};
const HEIGHT=150;
const Y0=126;
const PLOT_HEIGHT=92;

export function AuthorInsightsChart({series,label,start,middle,end}:Props){
 const {theme}=useAppState();
 const [width,setWidth]=useState(320);
 const values=series.length?series.map(s=>s.reads):[0];
 const max=Math.max(1,...values);
 const usable=Math.max(1,width-24);
 const points=values.map((v,i)=>({
  x:12+(i/Math.max(1,values.length-1))*usable,
  y:Y0-Math.min(1,Math.max(0,v/max))*PLOT_HEIGHT,
 }));
 const segments=points.slice(0,-1).map((p,i)=>{
  const next=points[i+1],dx=next.x-p.x,dy=next.y-p.y;
  const length=Math.sqrt(dx*dx+dy*dy);
  const angle=Math.atan2(dy,dx);
  return {key:i,left:(p.x+next.x-length)/2,top:(p.y+next.y)/2-1,length,angle};
 });
 return <View accessible accessibilityRole="image" accessibilityLabel={label} style={{borderRadius:12,backgroundColor:theme.surface,overflow:'hidden',marginTop:12}}>
  <View onLayout={event=>{const next=Math.max(24,Math.round(event.nativeEvent.layout.width));setWidth(old=>old===next?old:next);}} style={{width:'100%',height:HEIGHT,position:'relative'}}>
   {[34,65,96,126].map(y=><View key={y} style={{position:'absolute',top:y,left:12,right:12,height:1,backgroundColor:theme.border}}/>)}
   {segments.map(segment=><View key={segment.key} style={{position:'absolute',left:segment.left,top:segment.top,width:segment.length,height:2.4,borderRadius:2,backgroundColor:'#8B5CF6',transform:[{rotate:`${segment.angle}rad`}]}}/>)}
   {points.map((point,i)=><View key={i} style={{position:'absolute',left:point.x-3.2,top:point.y-3.2,width:6.4,height:6.4,borderRadius:4,backgroundColor:theme.surface,borderWidth:1.6,borderColor:'#8B5CF6'}}/>)}
  </View>
  <View style={{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:12,paddingBottom:8}}>
   {[start,middle,end].map((item,i)=><Text key={i} style={{fontSize:9,color:theme.muted,fontWeight:'500'}}>{item}</Text>)}
  </View>
 </View>;
}
