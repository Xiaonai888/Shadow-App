import React,{createContext,useContext,useEffect,useState} from 'react';
import {BackHandler} from 'react-native';
import {validId} from '../story/storyTypes';
import type {Novel} from '../home/catalogue';
import type {FooterRoute} from '../ui/ShadowChrome';
import type {Labels} from '../ui/theme';
// Only implemented preview screens are registered. Extend this union and registry
// when real screens are ready; App.tsx remains the composition root.
export type Route = {name:'home'}|{name:'sample'}|{name:'progress'}|{name:'author';novel:Novel|null}|{name:'story';storyId:string}|{name:'search'}|{name:'login'}|{name:'episode';storyId:string;episodeId:string};
export const HOME:Route={name:'home'};
export const enabledFooter:ReadonlyArray<FooterRoute>=['/'];
export function routeTitle(route:Route,t:Labels){switch(route.name){case 'login':return t.mine;case 'episode':return t.read;case 'search':return t.search;case 'story':return t.stories;case 'sample':return t.sampleTitle;case 'author':return t.author;case 'progress':return t.progress;default:return t.stories;}}
function useNavigationModel(){
  const [stack,setStack]=useState<Route[]>([HOME]);
  const route=stack[stack.length-1];
  function push(next:Route){setStack(old=>old[old.length-1].name===next.name?old:[...old,next]);}
  function open(name:'sample'|'progress'|'search'|'login'){push({name});}
  function openAuthor(novel:Novel|null){push({name:'author',novel});}
  function openStory(storyId:string){if(validId(storyId))push({name:'story',storyId});}
  function openEpisode(storyId:string,episodeId:string){if(validId(storyId)&&validId(episodeId))push({name:'episode',storyId,episodeId});}
  function switchEpisode(storyId:string,episodeId:string){if(!validId(storyId)||!validId(episodeId))return;setStack(old=>{const top=old[old.length-1];return top.name==='episode'&&top.storyId===storyId&&top.episodeId!==episodeId?[...old.slice(0,-1),{name:'episode',storyId,episodeId}]:old;});}
  function back(){setStack(old=>old.length>1?old.slice(0,-1):old);}
  function navigateFooter(next:FooterRoute){if(next==='/')setStack([HOME]);}
  useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(stack.length<=1)return false;back();return true;});return()=>sub.remove();},[stack.length]);
  return {route,stack,open,openAuthor,openStory,openEpisode,switchEpisode,back,navigateFooter};
}
const Context=createContext<ReturnType<typeof useNavigationModel>|null>(null);
export function NavigationProvider({children}:React.PropsWithChildren){const value=useNavigationModel();return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useNavigation(){const value=useContext(Context);if(!value)throw new Error('NAVIGATION_PROVIDER_REQUIRED');return value;}
