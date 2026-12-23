import React from 'react';
import {View,Text,Pressable} from 'react-native';
import {useAppState} from '../core/AppState';
import type {WalletBalances as Balances} from './accountTypes';
const words={km:['Diamond','Coin','Voucher'],en:['Diamond','Coin','Voucher'],zh:['钻石','金币','兑换券'],ja:['ダイヤ','コイン','クーポン'],ko:['다이아','코인','바우처']};
export function WalletBalances({value,onPress}:{value?:Balances;onPress?:()=>void}){
 const {styles,language}=useAppState();
 const content=<View style={{flexDirection:'row',justifyContent:'space-around',paddingVertical:12}}>{(['diamond','coin','voucher'] as const).map((key,i)=><View key={key} style={{alignItems:'center',gap:5,flex:1}}><Text style={styles.bold}>{value?.[key]?.toLocaleString()??'—'}</Text><Text style={styles.muted}>{words[language][i]}</Text></View>)}</View>;
 return onPress?<Pressable accessibilityRole="button" onPress={onPress}>{content}</Pressable>:content;
}
