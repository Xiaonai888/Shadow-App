import React, {useState} from 'react';
import {ActivityIndicator, StatusBar, Pressable, ScrollView, Text, View} from 'react-native';
import registry from '../../feature-registry.json';
import {languages, previewStyles} from '../ui/theme';
import {StoryGrid} from '../home/StoryGrid';
import {SearchScreen} from '../search/SearchScreen';
import {StoryDetailScreen} from '../story/StoryDetailScreen';
import {useAccount} from '../auth/AccountSession';
import {LoginScreen} from '../auth/LoginScreen';
import {EpisodeReaderScreen} from '../reading/EpisodeReaderScreen';
import {ContinueReadingShelf} from '../home/ContinueReadingShelf';
import {HomeShelves} from '../home/HomeShelves';
import {useAppState} from './AppState';
import {useNavigation,enabledFooter,routeTitle} from './Navigation';
import {SafeAreaView} from 'react-native-safe-area-context';
import {StoriesHeader,PageHeader,ShadowFooter} from '../ui/ShadowChrome';
const SAMPLE = [
  'ពន្លឺព្រះអាទិត្យនៅពេលព្រឹកបានរំលេចលើទំព័រសៀវភៅមួយដែលទុកនៅក្បែរបង្អួច។ នាងបើកភ្នែកឡើង រួចចាប់ផ្ដើមអានទំព័រដំបូងដោយស្ងប់ស្ងាត់។',
  'នៅខាងក្រៅ ខ្យល់បក់ស្រាលៗ។ រាល់ពាក្យក្នុងសៀវភៅធ្វើឱ្យនាងនឹកឃើញថា សូម្បីតែការចាប់ផ្ដើមដ៏តូចមួយ ក៏អាចនាំទៅកាន់ដំណើរដ៏វែងឆ្ងាយបាន។',
  'នាងញញឹម ហើយបន្តអាន។ ថ្ងៃនេះគ្រាន់តែជាទំព័រដំបូងនៃរឿងថ្មីមួយប៉ុណ្ណោះ។',
];
type Styles = ReturnType<typeof previewStyles>;
function Action({ label, onPress, styles, disabled = false }: {
  label: string; onPress: () => void; disabled?: boolean; styles: Styles;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
      onPress={onPress} style={({ pressed }) => [styles.button, (disabled || pressed) && styles.dim]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}
function PreviewControl({ label, selected, onPress, styles }: {
  label: string; selected?: boolean; onPress: () => void; styles: Styles;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected:!!selected}}
    onPress={onPress} style={[styles.control, selected && styles.controlSelected]}>
    <Text style={[styles.controlText, selected && styles.controlTextSelected]}>{label}</Text>
  </Pressable>;
}

export function PreviewScreens() {
  const {route, open, openAuthor, openStory,openEpisode} = useNavigation();
  const {account,ready}=useAccount();
  const reading = route.name === 'sample';
  const tab = route.name === 'author' ? 'author' : route.name === 'progress' ? 'progress' : 'read';
  const selected = route.name === 'author' ? route.novel : null;
  const [large,setLarge] = useState(false);
  const {novels,catalogue,notice,isDark,setIsDark,storyLanguage,changeStoryLanguage,language,setLanguage,theme,t,styles,loadCatalogue} = useAppState();
  const noticeText = notice?.kind === 'error' ? t.error + ' ' + (notice.code || '') : notice?.kind === 'wait' ? t.wait : notice?.kind === 'empty' ? t.empty : '';
  return <>
      {reading ? (
        <ScrollView style={styles.fill} contentContainerStyle={styles.reader}>
          <Text style={styles.heading}>{t.sampleTitle}</Text>
          <Text style={styles.muted}>{t.sampleWarning}</Text>
          <Pressable accessibilityRole="button" onPress={() => setLarge(!large)} style={styles.outline}>
            <Text style={styles.bold}>{large ? t.normal : t.larger}</Text>
          </Pressable>
          {SAMPLE.map((paragraph, index) => (
            <Text key={index} selectable style={[styles.paragraph, large && styles.largeParagraph]}>{paragraph}</Text>
          ))}
        </ScrollView>
      ) : (
        <ScrollView key={tab} style={styles.fill} contentContainerStyle={styles.content}>
          {tab === 'read' && <>
            <View style={styles.panel}>
              <Text style={styles.bold}>{t.preview} · {registry.release}</Text>
              <Text style={styles.muted}>{t.pending}: {t.genres}, {t.notifications}, {t.manga}, {t.chat}, {t.reels}, {t.discover}, {t.mine}</Text>
              <View style={styles.controls}>
                <PreviewControl styles={styles} label={t.author} onPress={() => openAuthor(null)} />
                <PreviewControl styles={styles} label={t.progress} onPress={() => open('progress')} />
                <PreviewControl styles={styles} selected={isDark} label={isDark ? t.dark : t.light} onPress={() => setIsDark(value => !value)} />
              </View>
              <View style={styles.controls}>
                {languages.map(lang => <PreviewControl key={lang} styles={styles} label={lang.toUpperCase()}
                  selected={language===lang} onPress={() => setLanguage(lang)} />)}
              </View>
            </View>
            <Text style={styles.heading}>{t.read}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{t.sampleTitle}</Text>
              <Text style={styles.muted}>{t.sampleText}</Text>
              <Action styles={styles} label={t.start} onPress={() => open('sample')} />
            </View>
            <Action styles={styles} label={account ? account.name : t.mine} disabled={!ready} onPress={()=>open('login')} />
            <ContinueReadingShelf session={account} enabled={route.name==='home'&&!!account} onOpenEpisode={item=>openEpisode(item.storyId,item.episodeId)}/>
            <HomeShelves />
            <Text style={styles.heading}>{t.catalogue}</Text>
            <Text style={styles.muted}>{t.catalogueDescription}</Text>
            <View style={styles.controls}>{languages.map(lang=><PreviewControl key={lang} styles={styles} label={lang.toUpperCase()} selected={storyLanguage===lang} onPress={()=>{changeStoryLanguage(lang);}} />)}</View>
            <Action styles={styles} label={catalogue === 'loading' ? t.loading : t.refresh}
              disabled={catalogue === 'loading'} onPress={loadCatalogue} />
            {catalogue === 'loading' ? <ActivityIndicator color={theme.icon} /> : null}
            {noticeText ? <Text accessibilityLiveRegion="polite" style={[styles.muted, notice?.kind==='error' && {color:theme.danger}]}>{noticeText}</Text> : null}
            <StoryGrid items={novels} theme={theme} labels={t} onSelect={novel=>{openStory(novel.id);}} />
          </>}
          {tab === 'author' && <>
            <Text style={styles.heading}>{t.author}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{selected?.author || t.unknownAuthor}</Text>
              <Text style={styles.muted}>{selected ? t.authorName : t.authorMissing}</Text>
              <Text style={styles.body}>{t.authPending}</Text>
            </View>
          </>}
          {tab === 'progress' && <>
            <Text style={styles.heading}>{t.progress}</Text>
            <Text style={styles.muted}>Stage {registry.stage} · {registry.release} · {registry.asOf}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{registry.baseline.web.staticRouteDeclarations} · Web route declarations</Text>
              <Text style={styles.body}>{registry.baseline.web.uniqueStaticRoutes} · routes</Text>
              <Text style={styles.body}>{registry.baseline.web.pageFileCount} · pages</Text>
              <Text style={styles.body}>{registry.baseline.backend.routeFileCount} · backend route files</Text>
              <Text style={styles.muted}>{t.inventory}</Text>
            </View>
            {registry.features.map(feature => (
              <View key={feature.id} style={styles.progressRow}>
                <Text style={styles.bold}>{feature.name}</Text>
                <Text style={styles.muted}>{feature.status === 'source_prepared' ? t.sourceReady : t.statusPending}</Text>
              </View>
            ))}
            <Text style={styles.muted}>{t.ledger}</Text>
          </>}
        </ScrollView>
      )}
  </>;
}

export function ShadowShell(){
  const {theme,t,styles,isDark}=useAppState();
  const {route,stack,open,openStory,openEpisode,back,navigateFooter}=useNavigation();
  const {account,ready,activate,getDeviceKey,clear,error}=useAccount();
  const storyRoute=stack.slice().reverse().find((item):item is Extract<typeof route,{name:'story'}>=>item.name==='story');
  const searchMounted=stack.some(item=>item.name==='search');
  const root=route.name==='home';
  return <SafeAreaView style={styles.safe} edges={['top','bottom','left','right']}>
    <StatusBar barStyle={isDark?'light-content':'dark-content'}/>
    {root?<StoriesHeader theme={theme} labels={t} isDark={isDark} onSearch={()=>open('search')}/>:<PageHeader theme={theme} title={routeTitle(route,t)} backLabel={t.back} onBack={back}/>}
    <View style={{flex:1,display:['story','search','episode','login'].includes(route.name)?'none':'flex'}}>
      <PreviewScreens/>
    </View>
    {searchMounted&&<View style={{flex:1,display:route.name==='search'?'flex':'none'}}><SearchScreen onOpenStory={openStory}/></View>}
    {storyRoute&&<View style={{flex:1,display:route.name==='story'?'flex':'none'}}><StoryDetailScreen storyId={storyRoute.storyId} onOpenEpisode={item=>openEpisode(storyRoute.storyId,item.id)}/></View>}
    {route.name==='episode'&&<EpisodeReaderScreen key={route.episodeId} account={account} storyId={route.storyId} episodeId={route.episodeId} onLogin={()=>open('login')}/>}
    {route.name==='login'&&(!ready?<ActivityIndicator color={theme.icon}/>:account?<View style={styles.content}><Text style={styles.heading}>{account.name}</Text><Text style={styles.body}>{account.username}</Text><Action styles={styles} label="Sign out on this device" onPress={()=>{void clear().then(back).catch(()=>{});}}/></View>:<LoginScreen getDeviceKey={getDeviceKey} onAccount={a=>{void activate(a).then(back).catch(()=>{});}}/>)}
    {error&&route.name==='login'?<Text style={{color:theme.danger}}>{error}</Text>:null}
    {root?<ShadowFooter theme={theme} labels={t} active="/" enabled={enabledFooter} onNavigate={navigateFooter}/>:null}
  </SafeAreaView>;
}
