import React,{useState,useEffect} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View,Modal} from 'react-native';
import {useAppState} from '../core/AppState';
import {useAccount} from '../auth/AccountSession';
import {useAccountProfile} from './useAccountProfile';
import {accountLabels} from './accountLabels';
import {mineTitle,type MinePage} from './mineMenu';
import {useNavigation} from '../core/Navigation';
export function AccountProfileScreen({onSignedOut}:{onSignedOut:()=>void}){
 const {account,clear}=useAccount();const {openMinePage}=useNavigation();const {language,theme,styles}=useAppState();const t=accountLabels(language);const p=useAccountProfile(account);
 const [switcher,setSwitcher]=useState(false),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{setSwitcher(false)},[account]);
 if(!account)return null;
 const setPage=openMinePage;const title=(id:MinePage)=>mineTitle(id,language);const author=!!p.data?.author;
 const row=(id:MinePage,icon:string,subtitle?:string)=><Pressable key={id} accessibilityRole="button" onPress={()=>setPage(id)} style={{flexDirection:'row',alignItems:'center',padding:16,gap:14,borderBottomWidth:1,borderBottomColor:theme.border}}><Text style={{color:theme.icon,width:24,fontSize:19}}>{icon}</Text><View style={{flex:1}}><Text style={{color:theme.text,fontSize:15}}>{title(id)}</Text>{subtitle?<Text style={styles.muted}>{subtitle}</Text>:null}</View><Text style={styles.muted}>›</Text></Pressable>;
 const panel={backgroundColor:theme.surface,borderRadius:12,overflow:'hidden' as const};
 return <View style={{flex:1,backgroundColor:theme.soft}}><ScrollView contentContainerStyle={{padding:12,gap:10,paddingBottom:80}}>
 <View style={{flexDirection:'row',justifyContent:'flex-end',gap:24,padding:8}}>{(['support','messages','settings'] as const).map((id,i)=><Pressable key={id} accessibilityLabel={title(id)} onPress={()=>setPage(id)}><Text style={{fontSize:23,color:theme.icon}}>{['♧','✉','⚙'][i]}</Text></Pressable>)}</View>
 <View style={{flexDirection:'row',alignItems:'center',gap:16,padding:12}}>{p.data?.avatar?<Image source={{uri:p.data.avatar}} style={{width:64,height:64,borderRadius:32}}/>:<View style={{width:64,height:64,borderRadius:32,backgroundColor:theme.border}}/>}<View style={{flex:1}}><Text style={styles.heading}>{p.data?.name||account.name||account.username}</Text><Pressable onPress={()=>setSwitcher(true)}><Text style={styles.muted}>{language==='km'?'ប្ដូរប្រវត្តិរូប':'Switch Profile'} ⌄</Text></Pressable></View></View>
 {p.loading?<ActivityIndicator color={theme.icon}/>:null}{p.error?<Pressable onPress={p.refresh}><Text style={styles.muted}>{t.retry}</Text></Pressable>:null}
 <View style={{flexDirection:'row',justifyContent:'space-around',paddingVertical:12}}>{['Diamond','Coin','Voucher'].map(x=><View key={x} style={{alignItems:'center',gap:5}}><Text style={styles.bold}>—</Text><Text style={styles.muted}>{x}</Text></View>)}</View>
 <View style={panel}>{row('wallet','▣')}{row('checkin','☑')}</View>
 {author?<View style={panel}>{row('dashboard','✒',language==='km'?'គ្រប់គ្រងរឿង ភាគ និងទំព័រអ្នកនិពន្ធ':'Manage stories, episodes, and your author page')}</View>:null}
 <View style={panel}><Pressable onPress={()=>setPage('premium')} style={{backgroundColor:'#292929',padding:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:'#fff',fontWeight:'bold'}}>♛ Premium</Text><Text style={{backgroundColor:'#f6b800',color:'#111827',paddingHorizontal:14,paddingVertical:5,borderRadius:6}}>Go</Text></Pressable>{(['mall','earnings','comments','library','frame','app','game','saved','feedback','help','about'] as const).map((id,i)=>row(id,['▱','◉','☏','▥','▧','▦','♧','♧','✎','?','ⓘ'][i]))}</View>
 <View style={panel}><Pressable disabled={busy} onPress={async()=>{if(busy)return;setBusy(true);setFailed(false);try{await clear();onSignedOut()}catch{setFailed(true)}finally{setBusy(false)}}} style={{padding:16}}><Text style={{color:theme.danger}}>{t.logout}</Text></Pressable>{failed?<Text style={{color:theme.danger}}>{t.error}</Text>:null}</View>
 </ScrollView>{author?<Pressable accessibilityLabel={title('write')} onPress={()=>setPage('write')} style={{position:'absolute',bottom:18,right:18,width:52,height:52,borderRadius:26,backgroundColor:'#f6b800',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:24,color:'#111827'}}>✒</Text></Pressable>:null}
 <Modal visible={switcher} transparent animationType="fade" onRequestClose={()=>setSwitcher(false)}><View style={{flex:1,backgroundColor:'#0006',justifyContent:'center',padding:24}}><View style={[panel,{padding:12}]}><Pressable onPress={()=>setSwitcher(false)} style={{padding:16}}><Text style={styles.bold}>{p.data?.name||account.name} · {language==='km'?'អ្នកអាន':'Reader'}</Text></Pressable>{author?<Pressable onPress={()=>{setSwitcher(false);setPage('author')}} style={{padding:16}}><Text style={styles.bold}>{p.data?.author?.name} · {title('author')}</Text></Pressable>:null}<Pressable onPress={()=>setSwitcher(false)} style={{padding:16,alignItems:'center'}}><Text style={styles.bold}>×</Text></Pressable></View></View></Modal>
 </View>;
}
