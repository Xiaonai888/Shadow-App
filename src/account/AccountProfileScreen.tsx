import React,{useState} from 'react';
import {ActivityIndicator,Image,Pressable,ScrollView,Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {useAccount} from '../auth/AccountSession';
import {useAccountProfile} from './useAccountProfile';
import {accountLabels} from './accountLabels';
export function AccountProfileScreen({onSignedOut}:{onSignedOut:()=>void}){
 const {account,clear}=useAccount();const {language,theme,styles}=useAppState();const t=accountLabels(language);const p=useAccountProfile(account);const [busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 if(!account)return null;
 const card=(name:string,username:string,bio:string,avatar:string)=><View style={styles.panel}>{avatar?<Image source={{uri:avatar}} style={{width:80,height:80,borderRadius:40,alignSelf:'center'}}/>:null}<Text style={styles.heading}>{name}</Text><Text style={styles.muted}>{username?`@${username}`:''}</Text>{bio?<Text style={styles.body}>{bio}</Text>:null}</View>;
 return <ScrollView style={styles.fill} contentContainerStyle={styles.content}><Text style={styles.heading}>{t.account}</Text>{p.loading?<ActivityIndicator color={theme.icon} accessibilityLabel={t.loading}/>:null}{p.error?<Text style={styles.muted}>{t.error}</Text>:null}{p.data?card(p.data.name,p.data.username,p.data.bio,p.data.avatar):null}{p.data?.author?<><Text style={styles.heading}>{t.author}</Text>{card(p.data.author.name,p.data.author.username,p.data.author.bio,p.data.author.avatar)}<Text style={styles.muted}>{p.data.author.status}</Text></>:null}<Pressable accessibilityRole="button" disabled={p.loading} onPress={p.refresh} style={styles.outline}><Text style={styles.bold}>{t.retry}</Text></Pressable><Pressable accessibilityRole="button" disabled={busy} style={styles.button} onPress={async()=>{if(busy)return;setBusy(true);setFailed(false);try{await clear();onSignedOut();}catch{setFailed(true);}finally{setBusy(false);}}}><Text style={styles.buttonText}>{t.logout}</Text></Pressable>{failed?<Text style={{color:theme.danger}}>{t.error}</Text>:null}</ScrollView>;
}
