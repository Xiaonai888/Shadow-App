import {useCallback,useEffect,useRef,useState} from 'react';
import {Animated,type NativeScrollEvent,type NativeSyntheticEvent} from 'react-native';
export type BarScrollHandler=(event:NativeSyntheticEvent<NativeScrollEvent>)=>void;
export function useAutoHideBars(route:string){
 const enabled=['home','manga','chat'].includes(route);
 const animation=useRef(new Animated.Value(0)).current;
 const last=useRef<number|null>(null),hidden=useRef(false);
 const [isHidden,setHidden]=useState(false);
 const show=useCallback((next:boolean)=>{if(hidden.current===next)return;hidden.current=next;setHidden(next);animation.stopAnimation();Animated.timing(animation,{toValue:next?1:0,duration:200,useNativeDriver:true}).start();},[animation]);
 useEffect(()=>{last.current=null;show(false);return()=>animation.stopAnimation();},[route,show,animation]);
 const onScroll=useCallback<BarScrollHandler>(event=>{if(!enabled)return;const e=event.nativeEvent;const y=Math.max(0,Math.min(e.contentOffset.y,Math.max(0,e.contentSize.height-e.layoutMeasurement.height)));const previous=last.current;last.current=y;if(y<20)show(false);else if(previous!==null){const delta=y-previous;if(delta>8)show(true);else if(delta< -8)show(false);}},[enabled,show]);
 return {animation,isHidden:enabled&&isHidden,onScroll};
}
