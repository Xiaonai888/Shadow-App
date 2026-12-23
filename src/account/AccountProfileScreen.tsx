import React,{useState,useEffect} from 'react';
import { Image,Pressable,ScrollView,Text,View,Modal,RefreshControl,AppState} from 'react-native';
import {WalletBalances} from './WalletBalances';
import {useAppState} from '../core/AppState';
import {useAccount} from '../auth/AccountSession';
import {useAccountProfile} from './useAccountProfile';
import {accountLabels} from './accountLabels';
import {mineTitle,type MinePage} from './mineMenu';
import {useNavigation} from '../core/Navigation';
export function AccountProfileScreen({onSignedOut}:{onSignedOut:()=>void}){
 const {account,clear}=useAccount();const {openMinePage,route}=useNavigation();const {language,theme,styles}=useAppState();const t=accountLabels(language);const p=useAccountProfile(account);
 const [switcher,setSwitcher]=useState(false),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{setSwitcher(false)},[account]);
 useEffect(()=>{if(route.name!=='mine')return;void p.ensure();const sub=AppState.addEventListener('change',s=>{if(s==='active')void p.ensure();});return()=>sub.remove();},[route.name,account]);
 if(!account)return null;
 const title=(id:MinePage)=>mineTitle(id,language),author=!!p.data?.author;
 const panel={backgroundColor:theme.surface,borderRadius:12,overflow:'hidden' as const};
 const row=(id:MinePage,icon:string,subtitle?:string)=><Pressable key={id} accessibilityRole="button" onPress={()=>openMinePage(id)} style={{flexDirection:'row',alignItems:'center',minHeight:54,paddingHorizontal:16,paddingVertical:12,gap:12,borderBottomWidth:0.5,borderBottomColor:theme.border}}><Text style={{color:theme.icon,width:22,fontSize:18}}>{icon}</Text><View style={{flex:1}}><Text style={{color:theme.text,fontSize:14}}>{title(id)}</Text>{subtitle?<Text style={styles.muted}>{subtitle}</Text>:null}</View><Text style={styles.muted}>›</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:theme.surface}}><ScrollView alwaysBounceVertical refreshControl={<RefreshControl refreshing={p.loading} onRefresh={()=>void p.refresh()} tintColor={theme.icon} colors={[theme.icon]}/>} contentContainerStyle={{padding:14,gap:12,paddingBottom:80}}>
 <View style={{flexDirection:'row',justifyContent:'flex-end',gap:24,padding:8}}>{(['support','messages','settings'] as const).map((id,i)=><Pressable key={id} accessibilityLabel={title(id)} onPress={()=>openMinePage(id)}><Text style={{fontSize:23,color:theme.icon}}>{['♧','✉','⚙'][i]}</Text></Pressable>)}</View>
 <View style={{flexDirection:'row',alignItems:'center',gap:16,padding:12}}>{p.data?.avatar?<Image source={{uri:p.data.avatar}} style={{width:64,height:64,borderRadius:32}}/>:<View style={{width:64,height:64,borderRadius:32,backgroundColor:theme.soft}}/>}<View style={{flex:1}}><Text style={styles.heading}>{p.data?.name||account.name||account.username}</Text><Pressable onPress={()=>setSwitcher(true)}><Text style={styles.muted}>{language==='km'?'ប្ដូរប្រវត្តិរូប':'Switch Profile'} ⌄</Text></Pressable></View></View>
 {p.error?<Pressable onPress={()=>void p.refresh()}><Text style={styles.muted}>{t.retry}</Text></Pressable>:null}
 <WalletBalances value={p.data?.wallet} onPress={()=>openMinePage('wallet')}/>
 <View style={[panel,{flexDirection:'row',borderWidth:0.5,borderColor:theme.border}]}>{(['wallet','checkin'] as const).map((id,i)=><Pressable key={id} onPress={()=>openMinePage(id)} style={{flex:1,flexDirection:'row',alignItems:'center',gap:8,padding:14}}><Text style={{color:theme.icon}}>{i?'☑':'▣'}</Text><View style={{flex:1}}><Text style={{color:theme.text}}>{title(id)}</Text><Text style={styles.muted}>{language==='km'?(i?'រង្វាន់ប្រចាំថ្ងៃ':'សមតុល្យ និងការទិញ'):(i?'Daily rewards':'Balance & purchases')}</Text></View></Pressable>)}</View>
 {author?<View style={panel}>{row('dashboard','✒',language==='km'?'គ្រប់គ្រងរឿង ភាគ និងទំព័រអ្នកនិពន្ធ':'Manage stories, episodes, and your author page')}</View>:null}
 <View style={panel}><Pressable onPress={()=>openMinePage('premium')} style={{backgroundColor:'#292929',padding:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:'#fff',fontWeight:'bold',fontStyle:'italic'}}>♛ Premium</Text><Text style={{backgroundColor:'#f6b800',color:'#111827',paddingHorizontal:14,paddingVertical:5,borderRadius:6}}>Go</Text></Pressable>{(['mall','earnings','comments','library','frame','app','game','saved','feedback','help','about'] as const).map((id,i)=>row(id,['▱','◉','☏','▥','▧','▦','♧','♧','✎','?','ⓘ'][i]))}</View>
 <View style={panel}><Pressable disabled={busy} onPress={async()=>{if(busy)return;setBusy(true);setFailed(false);try{await clear();onSignedOut()}catch{setFailed(true)}finally{setBusy(false)}}} style={{padding:16}}><Text style={{color:theme.danger}}>↪  {t.logout}</Text></Pressable>{failed?<Text style={{color:theme.danger}}>{t.error}</Text>:null}</View>
 </ScrollView>{author?<Pressable accessibilityLabel={title('write')} onPress={()=>openMinePage('write')} style={{position:'absolute',bottom:18,right:18,width:52,height:52,borderRadius:26,backgroundColor:'#f6b800',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:24,color:'#111827'}}>✒</Text></Pressable>:null}
 <Modal visible={switcher} transparent animationType="fade" onRequestClose={()=>setSwitcher(false)}><View style={{flex:1,backgroundColor:'#0006',justifyContent:'center',padding:24}}><View style={[panel,{padding:12}]}><Pressable onPress={()=>setSwitcher(false)} style={{padding:16}}><Text style={styles.bold}>{p.data?.name||account.name} · {language==='km'?'អ្នកអាន':'Reader'}</Text></Pressable>{author?<Pressable onPress={()=>{setSwitcher(false);openMinePage('author')}} style={{padding:16}}><Text style={styles.bold}>{p.data?.author?.name} · {title('author')}</Text></Pressable>:null}<Pressable onPress={()=>setSwitcher(false)} style={{padding:16,alignItems:'center'}}><Text style={styles.bold}>×</Text></Pressable></View></View></Modal>
 </View>;
}
