/** One mounted YouTube iframe at a time. YouTube owns video streaming and controls.
 * The native UI never downloads video, strips attribution or infers qualified views.
 */
import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,Linking,Pressable,Text,View} from 'react-native';
import WebView,{type WebViewMessageEvent,type WebViewProps} from 'react-native-webview';
import type {Reel} from './reelsApi';

const PARENT_ORIGIN='https://shadow-backend-kucw.onrender.com';
type PlayerState='loading'|'ready'|'playing'|'paused'|'stalled'|'error';
function htmlFor(id:string){
  // `id` is verified by reelsApi.youtubeId (11 URL-safe characters only).
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))throw Error('INVALID_YOUTUBE_ID');
  const url=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&controls=1&enablejsapi=1&rel=0&origin=${encodeURIComponent(PARENT_ORIGIN)}`;
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#090909}iframe{border:0;width:100%;height:100%;display:block}</style>
</head><body><iframe id="shadow-youtube" src="${url}" title="YouTube video" allow="autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
<script>
(function(){
 const target='https://www.youtube-nocookie.com';
 const iframe=document.getElementById('shadow-youtube');
 function tell(kind,detail){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({kind:kind,detail:detail==null?null:detail}));}
 function command(name,args){try{iframe.contentWindow.postMessage(JSON.stringify({event:'command',func:name,args:args||[]}),target);}catch(e){}}
 window.shadowRate=function(rate){if([0.5,1,1.5,2].indexOf(rate)>=0)command("setPlaybackRate",[rate]);};
 window.shadowCommand=function(name){if(['mute','unMute','playVideo','pauseVideo'].indexOf(name)>=0)command(name,[]);};
 function listen(){try{iframe.contentWindow.postMessage(JSON.stringify({event:'listening',id:'shadow-youtube'}),target);}catch(e){}}
 iframe.addEventListener('load',function(){listen();setTimeout(listen,250);setTimeout(listen,1000);tell('frame');});
 window.addEventListener('message',function(event){
  if(event.source!==iframe.contentWindow||!['https://www.youtube-nocookie.com','https://www.youtube.com'].includes(event.origin))return;
  let d=event.data;try{if(typeof d==='string')d=JSON.parse(d);}catch(e){return;}
  if(!d||typeof d!=='object')return;
  if(d.event==='onReady'){tell('ready');command('mute',[]);command('playVideo',[]);}
  else if(d.event==='onError'){tell('error',String(d.info||'PLAYER_ERROR'));}
  else if(d.event==='onStateChange'){tell('state',Number(d.info));}
  else if(d.event==='infoDelivery'&&d.info){
   if(typeof d.info.playerState==='number')tell('state',d.info.playerState);
   if(typeof d.info.currentTime==='number'&&typeof d.info.duration==='number')tell('progress',{position:d.info.currentTime,duration:d.info.duration});
  }
 });
})();
</script></body></html>`;
}
export function ReelsYouTubePlayer({reel,muted,onMutedChange,language,onPlaying,onQualifiedWatch,speed=1,onEnded}:{reel:Reel;muted:boolean;onMutedChange:(value:boolean)=>void;language:string;speed?:number;onEnded?:()=>void;onPlaying?:()=>void;onQualifiedWatch?:(seconds:number,duration:number)=>void}){
  const ref=useRef<WebView<WebViewProps>>(null);
  const [state,setState]=useState<PlayerState>('loading');
  const [failed,setFailed]=useState(false);
  const mutedRef=useRef(muted);mutedRef.current=muted;
  const playedRef=useRef(false);
  const endedRef=useRef(false);
  const rate=useCallback(()=>{ref.current?.injectJavaScript(`window.shadowRate&&window.shadowRate(${[0.5,1,1.5,2].includes(speed)?speed:1});true;`);},[speed]);
  useEffect(()=>{rate();},[rate]);
  const playingRef=useRef(false);
  const qualifiedRef=useRef(false);
  const previousTime=useRef<number|null>(null),previousAt=useRef(0);
  const coverage=useRef<Array<[number,number]>>([]);
  const html=useMemo(()=>htmlFor(reel.youtubeId),[reel.youtubeId]);
  const command=useCallback((name:'mute'|'unMute'|'pauseVideo'|'playVideo')=>{
    ref.current?.injectJavaScript(`window.shadowCommand&&window.shadowCommand('${name}');true;`);
  },[]);
  useEffect(()=>{command(muted?'mute':'unMute');},[muted,command]);
  useEffect(()=>{
    const timeout=setTimeout(()=>setState(x=>x==='loading'?'stalled':x),12000);
    return()=>clearTimeout(timeout);
  },[reel.id]);
  function progress(detail:unknown){
    if(!playingRef.current||qualifiedRef.current||!detail||typeof detail!=='object')return;
    const value=detail as {position?:unknown;duration?:unknown};
    const position=value.position,duration=value.duration;
    if(typeof position!=='number'||!Number.isFinite(position)||position<0||typeof duration!=='number'||!Number.isFinite(duration)||duration<=0||duration>43200||position>duration+1)return;
    const now=Date.now(),prev=previousTime.current,elapsed=previousAt.current?Math.max(0,(now-previousAt.current)/1000):0;
    previousTime.current=position;previousAt.current=now;
    const advance=prev===null?0:position-prev;
    const allowance=Math.max(1,Math.min(3,elapsed*Math.min(2,speed)+0.75));
    if(prev===null||advance<=0||advance>allowance)return; // Seeking must never count skipped positions.
    let start=Math.max(0,prev),end=Math.min(duration,position);if(end<=start)return;
    const merged:Array<[number,number]>=[];
    for(const [a,b] of coverage.current){if(b<start||a>end)merged.push([a,b]);else{start=Math.min(start,a);end=Math.max(end,b);}}
    merged.push([start,end]);merged.sort((a,b)=>a[0]-b[0]);coverage.current=merged;
    const watched=Math.min(duration,merged.reduce((total,[a,b])=>total+(b-a),0));
    const required=duration<30?Math.max(3,duration*0.6):Math.max(20,duration*0.2);
    if(watched>=required){qualifiedRef.current=true;onQualifiedWatch?.(watched,duration);}
  }
  function onMessage(event:WebViewMessageEvent){
    try{
      const m=JSON.parse(event.nativeEvent.data);
      if(m.kind==='ready'){
        setState('ready');rate();command(mutedRef.current?'mute':'unMute');command('playVideo');
      }else if(m.kind==='error'){setState('error');setFailed(true);}
      else if(m.kind==='state'){
        if(m.detail===1){endedRef.current=false;playingRef.current=true;setState('playing');if(!playedRef.current){playedRef.current=true;onPlaying?.();}}
        else if(m.detail===2||m.detail===0){playingRef.current=false;previousTime.current=null;setState('paused');if(m.detail===0&&!endedRef.current){endedRef.current=true;onEnded?.();}}
        else if(m.detail===3){playingRef.current=false;previousTime.current=null;setState('loading');}
      }else if(m.kind==='progress'){progress(m.detail);}
    }catch{ /* Ignore unsolicited/invalid iframe messages. */ }
  }
  function external(){void Linking.openURL(`https://www.youtube.com/watch?v=${reel.youtubeId}`).catch(()=>setFailed(true));}
  const isKm=language==='km';
  return <View style={{flex:1,backgroundColor:'#050505'}}>
    <View style={{flex:1,minHeight:210}}>
      <WebView<WebViewProps> ref={ref} key={reel.id} source={{html,baseUrl:PARENT_ORIGIN+'/'}}
        javaScriptEnabled domStorageEnabled allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={false} setSupportMultipleWindows={false} javaScriptCanOpenWindowsAutomatically={false}
        sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} cacheEnabled={false}
        originWhitelist={['https://*','about:blank']}
        onShouldStartLoadWithRequest={request=>{const url=request.url||'';return url.startsWith(PARENT_ORIGIN+'/')||url==='about:blank'||url.startsWith('https://www.youtube-nocookie.com/embed/')||url.startsWith('https://www.youtube.com/embed/');}}
        onMessage={onMessage} onError={()=>{setState('error');setFailed(true);}}
        style={{backgroundColor:'#050505',flex:1}} scrollEnabled={false} bounces={false}
      />
      {(state==='loading'||state==='stalled')&&<View pointerEvents="none" style={{position:'absolute',top:12,right:12}}><ActivityIndicator color="white"/></View>}
    </View>
    <View style={{height:55,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#101014'}}>
      <Pressable accessibilityRole="button" accessibilityLabel={state==='playing'?'Pause':'Play'} onPress={()=>command(state==='playing'?'pauseVideo':'playVideo')} style={{minWidth:68,minHeight:44,justifyContent:'center',alignItems:'center'}}>
        <Text style={{color:'white',fontSize:13,fontWeight:'600'}}>{state==='playing'?'Ⅱ':'▶'} {state==='playing'?(isKm?'ផ្អាក':'Pause'):(isKm?'ចាក់':'Play')}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={muted?'Unmute':'Mute'} onPress={()=>onMutedChange(!muted)} style={{minWidth:68,minHeight:44,justifyContent:'center',alignItems:'center'}}>
        <Text style={{color:'white',fontSize:13}}>{muted?'🔇':'🔊'} {muted?(isKm?'បើកសំឡេង':'Unmute'):(isKm?'បិទសំឡេង':'Mute')}</Text>
      </Pressable>
      <View style={{flex:1}}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Open on YouTube" onPress={external} style={{minWidth:75,minHeight:44,justifyContent:'center',alignItems:'center'}}><Text style={{color:'#eee',fontSize:11}}>YouTube ↗</Text></Pressable>
    </View>
    {(state==='error'||(state==='stalled'))&&<Pressable accessibilityRole="button" onPress={external} style={{padding:8,backgroundColor:'#231922',alignItems:'center'}}><Text style={{color:'#fff',fontSize:11}}>{isKm?'បើមិនចាក់បាន សូមមើលក្នុង YouTube':'Playback unavailable? Watch on YouTube'}</Text></Pressable>}
    {failed&&<Text accessibilityRole="alert" style={{textAlign:'center',color:'#ffc1c1',fontSize:11}}>{isKm?'មិនអាចបើកវីដេអូបាន':'Could not open the video'}</Text>}
  </View>;
}
