import React from 'react';
import {Text,View} from 'react-native';
import {useAppState} from '../core/AppState';
import {HomeSlideBanner} from './HomeSlideBanner';
import type {SlideSection} from './homeSlides';
export function HomeEditorialShelf({kind,active,onOpen}:{kind:'spotlight'|'event';active:boolean;onOpen:(id:string)=>void}){
 const {storyLanguage,styles}=useAppState();const section=( (kind==='spotlight'?'shadow_spotlight':'event_perks_hub')+(storyLanguage==='km'?'':'_'+storyLanguage)) as SlideSection;
 return <View style={{gap:10}}><Text style={styles.heading}>{kind==='spotlight'?'Shadow Spotlight':'Event & Perks Hub'}</Text><HomeSlideBanner key={section} section={section} active={active} onOpen={onOpen}/></View>;
}
