import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { brandAssets } from './brandAssets';
import type { Labels, Theme } from './theme';

type Asset = keyof typeof brandAssets;
function Glyph({ name, size = 21, tint }: { name: Asset; size?: number; tint?: string }) {
  const source: ImageSourcePropType = { uri: brandAssets[name] };
  return <Image accessible={false} source={source} resizeMode="contain"
    style={{ width:size, height:size, ...(tint ? { tintColor:tint } : {}) }} />;
}

type HeaderAction = { key: 'genres' | 'search' | 'notifications'; icon: Asset; onPress?: () => void };
// Header matches StoriesHeader.jsx's 92x36 logo, three controls and spacing.
// Actions are disabled until the real native routes exist.
export function StoriesHeader({ theme, labels, isDark, onGenres, onSearch, onNotifications }: {
  theme: Theme; labels: Labels; isDark: boolean;
  onGenres?: () => void; onSearch?: () => void; onNotifications?: () => void;
}) {
  const actions: HeaderAction[] = [
    {key:'genres',icon:'genres',onPress:onGenres},
    {key:'search',icon:'search',onPress:onSearch},
    {key:'notifications',icon:'bell',onPress:onNotifications},
  ];
  return <View style={{ backgroundColor:theme.nav }}>
    <View style={chrome.header}>
      <Image source={{uri:brandAssets[isDark?'logoDark':'logoLight']}}
        accessibilityLabel="Shadow" style={chrome.logo} resizeMode="contain" />
      <View style={chrome.headerActions}>
        {actions.map(action => <Pressable key={action.key}
          accessibilityRole="button" accessibilityLabel={labels[action.key]}
          accessibilityHint={!action.onPress ? labels.pending : undefined}
          accessibilityState={{disabled:!action.onPress}} disabled={!action.onPress}
          hitSlop={4} onPress={action.onPress} style={chrome.headerAction}>
          <Glyph name={action.icon} size={20} tint={theme.icon}/>
        </Pressable>)}
      </View>
    </View>
  </View>;
}

// Generic native page header based on Web PagePrimitives.PageHeader.
export function PageHeader({theme,title,backLabel,onBack}: {
  theme:Theme;title:string;backLabel:string;onBack:()=>void;
}) {
  return <View style={{backgroundColor:theme.nav,borderBottomColor:theme.border,borderBottomWidth:StyleSheet.hairlineWidth}}>
    <View style={chrome.pageHeader}>
      <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={chrome.back}>
        <Text style={{fontSize:26,color:theme.text,fontWeight:'500'}}>{'<'}</Text>
      </Pressable>
      <Text numberOfLines={1} style={{fontSize:18,fontWeight:'800',color:theme.text,flex:1}}>{title}</Text>
    </View>
  </View>;
}
export type FooterRoute = '/' | '/manga' | '/chat-story' | '/fast' | '/discover' | '/me';
const nav: ReadonlyArray<{route:FooterRoute;label:'stories'|'manga'|'chat'|'reels'|'discover'|'mine';icon:Asset;activeIcon?:Asset;size?:number}> = [
  {route:'/',label:'stories',icon:'stories',activeIcon:'storiesActive'},
  {route:'/manga',label:'manga',icon:'manga',activeIcon:'mangaActive',size:19},
  {route:'/chat-story',label:'chat',icon:'chat'},
  {route:'/fast',label:'reels',icon:'reels'},
  {route:'/discover',label:'discover',icon:'discover'},
  {route:'/me',label:'mine',icon:'mine'},
];
// Route IDs and order correspond to current Web Footer.jsx.
// Unsupported tabs are not fake screens; only registered routes can execute.
export function ShadowFooter({theme,labels,active,enabled,onNavigate}: {
  theme:Theme;labels:Labels;active:FooterRoute;enabled:ReadonlyArray<FooterRoute>;onNavigate:(route:FooterRoute)=>void;
}) {
  const {width,fontScale}=useWindowDimensions();
  const narrow=width<380||fontScale>1.15;
  return <View style={[chrome.footer,{backgroundColor:theme.nav,borderTopColor:theme.border}]}>
    <View style={chrome.navInner}>
      {nav.map(item=>{
        const selected=active===item.route;
        const disabled=!enabled.includes(item.route);
        const rasterActive=selected&&item.activeIcon;
        return <Pressable key={item.route} disabled={disabled}
          accessibilityRole="tab" accessibilityLabel={labels[item.label]}
          accessibilityHint={disabled?labels.pending:undefined}
          accessibilityState={{selected,disabled}}
          onPress={()=>onNavigate(item.route)} style={[chrome.navItem,narrow&&{minHeight:48}]}>
          <View style={selected&&!item.activeIcon?{borderRadius:12,backgroundColor:theme.accent}:undefined}>
            <Glyph name={rasterActive||item.icon} size={item.size||21}
              tint={rasterActive?undefined:selected?theme.accentText:theme.icon} />
          </View>
          <Text numberOfLines={narrow?2:1} style={{fontSize:10,lineHeight:12,textAlign:'center',color:theme.text,fontWeight:selected?'500':'400'}}>{labels[item.label]}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}
const chrome=StyleSheet.create({
  header:{minHeight:60,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:16,width:'100%',maxWidth:960,alignSelf:'center'},
  logo:{width:92,height:36},
  headerActions:{flexDirection:'row',alignItems:'center',gap:4},
  headerAction:{width:40,height:44,alignItems:'center',justifyContent:'center'},
  pageHeader:{minHeight:56,paddingHorizontal:16,alignItems:'center',flexDirection:'row',gap:12,maxWidth:960,width:'100%',alignSelf:'center'},
  back:{width:40,height:44,alignItems:'center',justifyContent:'center'},
  footer:{borderTopWidth:StyleSheet.hairlineWidth,paddingVertical:4,shadowColor:'#000',shadowOffset:{width:0,height:-2},shadowOpacity:0.08,shadowRadius:6,elevation:4},
  navInner:{width:'100%',maxWidth:480,paddingHorizontal:8,alignSelf:'center',flexDirection:'row',justifyContent:'space-around',alignItems:'stretch'},
  navItem:{minHeight:44,flex:1,minWidth:0,alignItems:'center',justifyContent:'center',gap:2,paddingHorizontal:1},
});
