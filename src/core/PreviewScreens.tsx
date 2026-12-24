import {DiscoverScreen} from '../discover/DiscoverScreen';
import {DiscoverSearchScreen} from '../discover/DiscoverSearchScreen';
import {ReelsScreen} from '../reels/ReelsScreen';
import {PublicAuthorPageScreen} from '../author/PublicAuthorPageScreen';
import {ChatStoryHomeScreen} from '../home/ChatStoryHomeScreen';
import React,{useEffect} from 'react';
import {MangaHomeScreen} from '../home/MangaHomeScreen';
import {HomeSlideBanner} from '../home/HomeSlideBanner';
import {ActivityIndicator,StatusBar,Pressable,ScrollView,Text,View,RefreshControl} from 'react-native';
import {StoryGrid} from '../home/StoryGrid';
import {SearchScreen} from '../search/SearchScreen';
import {StoryDetailScreen} from '../story/StoryDetailScreen';
import {AuthorStoryManagerScreen} from '../author/AuthorStoryManagerScreen';
import {useAccount} from '../auth/AccountSession';
import {LoginScreen} from '../auth/LoginScreen';
import {AccountProfileScreen} from '../account/AccountProfileScreen';
import {MinePageScreen} from '../account/MinePageScreen';
import {mineTitle} from '../account/mineMenu';
import {EpisodeReaderScreen} from '../reading/EpisodeReaderScreen';
import {ContinueReadingShelf} from '../home/ContinueReadingShelf';
import {HomeShelves} from '../home/HomeShelves';
import {useAppState} from './AppState';
import {useNavigation,enabledFooter,routeTitle} from './Navigation';
import {SafeAreaView} from 'react-native-safe-area-context';
import {StoriesHeader,PageHeader,ShadowFooter,AutoHideChrome} from '../ui/ShadowChrome';
import {useAutoHideBars,type BarScrollHandler} from '../ui/useAutoHideBars';
export function PreviewScreens({onScroll}:{onScroll?:BarScrollHandler}){
 const {route,openStory,openEpisode}=useNavigation();const {account}=useAccount();
 const {novels,catalogue,notice,storyLanguage,theme,t,styles,loadCatalogue}=useAppState();
 useEffect(()=>{if(route.name==='home'&&catalogue==='idle')void loadCatalogue();},[route.name,catalogue,storyLanguage]);
 const noticeText=notice?.kind==='error'?t.error:notice?.kind==='wait'?t.wait:notice?.kind==='empty'?t.empty:'';
 return <ScrollView onScroll={route.name==='home'?onScroll:undefined} scrollEventThrottle={16} style={styles.fill} contentContainerStyle={[styles.content,{paddingTop:48,paddingBottom:80}]} refreshControl={<RefreshControl refreshing={catalogue==='loading'} onRefresh={()=>void loadCatalogue()} tintColor={theme.icon}/>}>
 <HomeSlideBanner section="home_top_slider" active={route.name==='home'} onOpen={openStory}/>
 <ContinueReadingShelf session={account} enabled={route.name==='home'&&!!account} onOpenEpisode={item=>openEpisode(item.storyId,item.episodeId)}/>
 <HomeShelves active={route.name==='home'}/>
 <Text style={styles.heading}>{t.catalogue}</Text>
 {catalogue==='error'?<Pressable accessibilityRole="button" onPress={()=>void loadCatalogue()}><Text style={styles.muted}>{noticeText} · {t.refresh}</Text></Pressable>:noticeText?<Text style={styles.muted}>{noticeText}</Text>:null}
 <StoryGrid items={novels} theme={theme} labels={t} onSelect={novel=>openStory(novel.id)}/>
 </ScrollView>;
}
export function ShadowShell(){
 const {theme,t,styles,isDark,language}=useAppState();
 const {route,stack,open,openStory,openEpisode,back,navigateFooter}=useNavigation();
 const {account,ready,activate,getDeviceKey,error}=useAccount();
 const storyRoute=stack.slice().reverse().find((item):item is Extract<typeof route,{name:'story'}>=>item.name==='story');
 const searchIndex=stack.findIndex(item=>item.name==='search');const searchMounted=searchIndex>=0;const searchOrigin=stack[searchIndex-1]?.name;const searchType=searchOrigin==='manga'?'manga':searchOrigin==='chat'?'chat_story':'novel';const root=route.name==='home';const manga=route.name==='manga';const chat=route.name==='chat';const discover=route.name==='discover';const reels=route.name==='reels';const mine=route.name==='mine';const mineMounted=stack.some(item=>item.name==='mine');
 const authorStudio=!!account&&route.name==='minePage'&&(route.page==='author'||route.page==='dashboard'||route.page==='write');
 const bars=useAutoHideBars(route.name);
 return <SafeAreaView style={styles.safe} edges={['top','bottom','left','right']}>
 <View style={{flex:1,position:'relative',overflow:'hidden'}}>
 <StatusBar barStyle={isDark?'light-content':'dark-content'}/>
 {(root||manga||chat)?<AutoHideChrome edge="top" animation={bars.animation} hidden={bars.isHidden}><StoriesHeader theme={theme} labels={t} isDark={isDark} onSearch={()=>open('search')}/></AutoHideChrome>:mine||discover||reels||authorStudio||route.name==='authorManage'?null:<PageHeader theme={theme} title={route.name==='minePage'?mineTitle(route.page,language):routeTitle(route,t)} backLabel={t.back} onBack={back}/>}
 <View style={{flex:1,display:root?'flex':'none'}}><PreviewScreens onScroll={bars.onScroll}/></View>
 {stack.some(item=>item.name==='manga')&&<View style={{flex:1,display:manga?'flex':'none'}}><MangaHomeScreen active={manga} onScroll={bars.onScroll}/></View>}
 {stack.some(item=>item.name==='chat')&&<View style={{flex:1,display:chat?'flex':'none'}}><ChatStoryHomeScreen active={chat} onScroll={bars.onScroll}/></View>}
 {stack.some(item=>item.name==='reels')&&<View style={{flex:1,display:reels?'flex':'none'}}><ReelsScreen active={reels}/></View>}
 {stack.some(item=>item.name==='discover')&&<View style={{flex:1,display:discover?'flex':'none'}}><DiscoverScreen active={discover}/></View>}
 {route.name==='discoverSearch'&&<DiscoverSearchScreen/>}
 {searchMounted&&<View style={{flex:1,display:route.name==='search'?'flex':'none'}}><SearchScreen key={searchType} type={searchType} onOpenStory={openStory}/></View>}
 {route.name==='authorPublic'&&<PublicAuthorPageScreen key={route.username} username={route.username} active={true}/>}
 {storyRoute&&<View style={{flex:1,display:route.name==='story'?'flex':'none'}}><StoryDetailScreen storyId={storyRoute.storyId} onOpenEpisode={item=>openEpisode(storyRoute.storyId,item.id)}/></View>}
 {route.name==='episode'&&<EpisodeReaderScreen key={route.episodeId} account={account} storyId={route.storyId} episodeId={route.episodeId} onLogin={()=>open('login')}/>}
 {mineMounted&&<View style={{flex:1,display:mine?'flex':'none'}}>{ready?<AccountProfileScreen key={account?.accountId??'guest'} onSignedOut={()=>navigateFooter('/me')}/>:<ActivityIndicator color={theme.icon}/>}</View>}
 {route.name==='login'&&<View style={{flex:1}}>{!ready?<ActivityIndicator color={theme.icon}/>:account?<Pressable style={styles.outline} onPress={back}><Text style={styles.bold}>{t.back}</Text></Pressable>:<LoginScreen getDeviceKey={getDeviceKey} onAccount={a=>{void activate(a).then(back).catch(()=>{});}}/>}{error?<Text style={{color:theme.danger}}>{error}</Text>:null}</View>}
 {route.name==='minePage'&&<MinePageScreen key={route.page} page={route.page}/>}
 {route.name==='authorManage'&&<AuthorStoryManagerScreen key={route.storyId} account={account} storyId={route.storyId}/>}
 {['sample','progress','author'].includes(route.name)&&<View style={styles.content}><Text style={styles.muted}>{t.pending}</Text></View>}
 {reels&&<ShadowFooter theme={theme} labels={t} active="/fast" enabled={enabledFooter} onNavigate={navigateFooter}/>}
 {discover&&<ShadowFooter theme={theme} labels={t} active="/discover" enabled={enabledFooter} onNavigate={navigateFooter}/>}
 {mine&&<ShadowFooter theme={theme} labels={t} active="/me" enabled={enabledFooter} onNavigate={navigateFooter}/>}
 {(root||manga||chat)&&<AutoHideChrome edge="bottom" animation={bars.animation} hidden={bars.isHidden}><ShadowFooter theme={theme} labels={t} active={manga?'/manga':chat?'/chat-story':'/'} enabled={enabledFooter} onNavigate={navigateFooter}/></AutoHideChrome>}
 </View></SafeAreaView>;
}
