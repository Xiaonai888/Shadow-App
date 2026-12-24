import React,{createContext,useContext,useEffect,useState} from 'react';
import {BackHandler} from 'react-native';
import {validId} from '../story/storyTypes';
import type {Novel} from '../home/catalogue';
import type {FooterRoute} from '../ui/ShadowChrome';
import type {Labels} from '../ui/theme';
import type {MinePage} from '../account/mineMenu';
export type Route = {name:'home'}|{name:'manga'}|{name:'chat'}|{name:'discover'}|{name:'reels'}|{name:'authorPublic';username:string}|{name:'mine'}|{name:'minePage';page:MinePage}|{name:'sample'}|{name:'progress'}|{name:'author';novel:Novel|null}|{name:'story';storyId:string}|{name:'authorManage';storyId:string}|{name:'search'}|{name:'discoverSearch'}|{name:'login'}|{name:'episode';storyId:string;episodeId:string};
export const HOME:Route={name:'home'};
export const enabledFooter:ReadonlyArray<FooterRoute>=['/','/manga','/chat-story','/fast','/discover','/me'];
export function routeTitle(route:Route,t:Labels){switch(route.name){case 'chat':return t.chat;case 'discover':return t.discover;case 'reels':return t.reels;case 'authorPublic':return t.author;case 'manga':return t.manga;case 'mine':case 'minePage':case 'login':return t.mine;case 'episode':return t.read;case 'search':case 'discoverSearch':return t.search;case 'story':return t.stories;case 'sample':return t.sampleTitle;case 'author':case 'authorManage':return t.author;case 'progress':return t.progress;default:return t.stories;}}
function useNavigationModel(){
 const [stack,setStack]=useState<Route[]>([HOME]);const route=stack[stack.length-1];
 function push(next:Route){setStack(old=>{const top=old[old.length-1];return top.name===next.name&&!(top.name==='minePage'&&next.name==='minePage'&&top.page!==next.page)&&!(top.name==='authorManage'&&next.name==='authorManage'&&top.storyId!==next.storyId)?old:[...old,next]});}
 function open(name:'sample'|'progress'|'search'|'login'|'mine'){if(name==='search'&&(route.name==='discover'||route.name==='reels'))push({name:'discoverSearch'});else push({name});}
 function openMinePage(page:MinePage){push({name:'minePage',page});}
 function openAuthor(novel:Novel|null){push({name:'author',novel});}
 function openPublicAuthor(username:string){const name=username.trim().replace(/^@+/,'').toLowerCase();if(/^[a-z0-9_]{1,60}$/.test(name))push({name:'authorPublic',username:name});}
 function openStory(storyId:string){if(validId(storyId))push({name:'story',storyId});}
 function openAuthorManager(storyId:string){if(validId(storyId))push({name:'authorManage',storyId});}
 function openEpisode(storyId:string,episodeId:string){if(validId(storyId)&&validId(episodeId))push({name:'episode',storyId,episodeId});}
 function switchEpisode(storyId:string,episodeId:string){if(!validId(storyId)||!validId(episodeId))return;setStack(old=>{const top=old[old.length-1];return top.name==='episode'&&top.storyId===storyId&&top.episodeId!==episodeId?[...old.slice(0,-1),{name:'episode',storyId,episodeId}]:old;});}
 function back(){setStack(old=>old.length>1?old.slice(0,-1):old);}
 function navigateFooter(next:FooterRoute){if(next==='/')setStack([HOME]);else if(next==='/manga')setStack([HOME,{name:'manga'}]);else if(next==='/chat-story')setStack([HOME,{name:'chat'}]);else if(next==='/discover')setStack([HOME,{name:'discover'}]);else if(next==='/fast')setStack([HOME,{name:'reels'}]);else if(next==='/me')setStack(old=>old.length===2&&old[1].name==='mine'?old:[HOME,{name:'mine'}]);}
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(stack.length<=1)return false;back();return true;});return()=>sub.remove();},[stack.length]);
 return {route,stack,open,openMinePage,openAuthor,openPublicAuthor,openStory,openAuthorManager,openEpisode,switchEpisode,back,navigateFooter};
}
const Context=createContext<ReturnType<typeof useNavigationModel>|null>(null);
export function NavigationProvider({children}:React.PropsWithChildren){const value=useNavigationModel();return <Context.Provider value={value}>{children}</Context.Provider>;}
export function useNavigation(){const value=useContext(Context);if(!value)throw new Error('NAVIGATION_PROVIDER_REQUIRED');return value;}
