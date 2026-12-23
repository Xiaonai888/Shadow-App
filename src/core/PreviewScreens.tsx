import React,{useEffect} from 'react';
import {HomeSlideBanner} from '../home/HomeSlideBanner';
import {ActivityIndicator,StatusBar,Pressable,ScrollView,Text,View} from 'react-native';
import {languages} from '../ui/theme';
import {StoryGrid} from '../home/StoryGrid';
import {SearchScreen} from '../search/SearchScreen';
import {StoryDetailScreen} from '../story/StoryDetailScreen';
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
import {StoriesHeader,PageHeader,ShadowFooter} from '../ui/ShadowChrome';
export function PreviewScreens(){
 const {route,openStory,openEpisode}=useNavigation();const {account}=useAccount();
 const {novels,catalogue,notice,storyLanguage,changeStoryLanguage,theme,t,styles,loadCatalogue}=useAppState();
 useEffect(()=>{if(route.name==='home'&&catalogue==='idle')void loadCatalogue();},[route.name,catalogue,storyLanguage]);
 const noticeText=notice?.kind==='error'?t.error:notice?.kind==='wait'?t.wait:notice?.kind==='empty'?t.empty:'';
 return <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
 <HomeSlideBanner section="home_top_slider" active={route.name==='home'} onOpen={openStory}/>
 <ContinueReadingShelf session={account} enabled={route.name==='home'&&!!account} onOpenEpisode={item=>openEpisode(item.storyId,item.episodeId)}/>
 <HomeShelves active={route.name==='home'}/>
 <Text style={styles.heading}>{t.catalogue}</Text>
 <View style={styles.controls}>{languages.map(lang=><Pressable key={lang} accessibilityRole="button" accessibilityState={{selected:storyLanguage===lang}} style={[styles.control,storyLanguage===lang&&styles.controlSelected]} onPress={()=>changeStoryLanguage(lang)}><Text style={[styles.controlText,storyLanguage===lang&&styles.controlTextSelected]}>{lang.toUpperCase()}</Text></Pressable>)}</View>
 <Pressable accessibilityRole="button" disabled={catalogue==='loading'} style={styles.button} onPress={loadCatalogue}><Text style={styles.buttonText}>{catalogue==='loading'?t.loading:t.refresh}</Text></Pressable>
 {catalogue==='loading'&&<ActivityIndicator color={theme.icon}/>}{noticeText?<Text style={styles.muted}>{noticeText}</Text>:null}
 <StoryGrid items={novels} theme={theme} labels={t} onSelect={novel=>openStory(novel.id)}/>
 </ScrollView>;
}
export function ShadowShell(){
 const {theme,t,styles,isDark,language}=useAppState();
 const {route,stack,open,openMinePage,openStory,openEpisode,back,navigateFooter}=useNavigation();
 const {account,ready,activate,getDeviceKey,error}=useAccount();
 const storyRoute=stack.slice().reverse().find((item):item is Extract<typeof route,{name:'story'}>=>item.name==='story');
 const searchMounted=stack.some(item=>item.name==='search');const root=route.name==='home';const mine=route.name==='mine';const mineMounted=stack.some(item=>item.name==='mine');
 return <SafeAreaView style={styles.safe} edges={['top','bottom','left','right']}>
 <StatusBar barStyle={isDark?'light-content':'dark-content'}/>
 {root?<StoriesHeader theme={theme} labels={t} isDark={isDark} onSearch={()=>open('search')}/>:mine&&account?null:<PageHeader theme={theme} title={route.name==='minePage'?mineTitle(route.page,language):routeTitle(route,t)} backLabel={t.back} onBack={back}/>}
 <View style={{flex:1,display:root?'flex':'none'}}><PreviewScreens/></View>
 {searchMounted&&<View style={{flex:1,display:route.name==='search'?'flex':'none'}}><SearchScreen onOpenStory={openStory}/></View>}
 {storyRoute&&<View style={{flex:1,display:route.name==='story'?'flex':'none'}}><StoryDetailScreen storyId={storyRoute.storyId} onOpenEpisode={item=>openEpisode(storyRoute.storyId,item.id)}/></View>}
 {route.name==='episode'&&<EpisodeReaderScreen key={route.episodeId} account={account} storyId={route.storyId} episodeId={route.episodeId} onLogin={()=>open('login')}/>}
 {mineMounted&&account&&<View style={{flex:1,display:mine?'flex':'none'}}><AccountProfileScreen key={account.accountId} onSignedOut={()=>navigateFooter('/me')}/></View>}
 {((mine&&!account)||route.name==='login')&&<View style={{flex:1}}>{!ready?<ActivityIndicator color={theme.icon}/>:account?<Pressable style={styles.outline} onPress={back}><Text style={styles.bold}>{t.back}</Text></Pressable>:<LoginScreen getDeviceKey={getDeviceKey} onAccount={a=>{void activate(a).then(()=>{if(!mine)back();}).catch(()=>{});}}/>}{error?<Text style={{color:theme.danger}}>{error}</Text>:null}{mine&&<Pressable style={styles.outline} onPress={()=>openMinePage('settings')}><Text style={styles.bold}>{mineTitle('settings',language)}</Text></Pressable>}</View>}
 {route.name==='minePage'&&<MinePageScreen key={route.page} page={route.page}/>}
 {['sample','progress','author'].includes(route.name)&&<View style={styles.content}><Text style={styles.muted}>{t.pending}</Text></View>}
 {(root||mine)&&<ShadowFooter theme={theme} labels={t} active={mine?'/me':'/'} enabled={enabledFooter} onNavigate={navigateFooter}/>}
 </SafeAreaView>;
}
