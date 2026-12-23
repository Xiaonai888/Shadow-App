import React from 'react';
import {ActivityIndicator,Pressable,Text,View} from 'react-native';
import {useAccount} from '../auth/AccountSession';
import {useAppState} from '../core/AppState';
import {useAccountProfile} from './useAccountProfile';
import {WalletBalances} from './WalletBalances';
export function WalletScreen(){
 const {account}=useAccount();const {styles,theme,t}=useAppState();const p=useAccountProfile(account);
 return <View style={styles.panel}>{p.loading?<ActivityIndicator color={theme.icon}/>:null}{p.error?<Text style={styles.muted}>{t.error}</Text>:null}<WalletBalances value={p.data?.wallet}/><Pressable accessibilityRole="button" disabled={p.loading} onPress={p.refresh} style={styles.outline}><Text style={styles.bold}>{t.refresh}</Text></Pressable><Text style={styles.muted}>{t.pending}</Text></View>;
}
