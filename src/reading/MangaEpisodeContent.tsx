import React from 'react';
import {FlatList,Image,Text,View,useWindowDimensions} from 'react-native';
import type {MangaPage} from './episodeTypes';

/** Bounded, windowed image pages. Images are only rendered for visible pages. */
export function MangaEpisodeContent({pages,onProgress,header,footer,emptyLabel}:{pages:MangaPage[];onProgress:(percent:number)=>void;header:React.ReactElement;footer:React.ReactElement;emptyLabel:string}){
 const {width}=useWindowDimensions();
 return <FlatList data={pages} keyExtractor={(item,i)=>item.id+':'+i} style={{flex:1,backgroundColor:'#fff'}}
  initialNumToRender={2} maxToRenderPerBatch={3} windowSize={5} removeClippedSubviews={false}
  ListHeaderComponent={header} ListFooterComponent={footer}
  onScroll={e=>{const {contentOffset,contentSize,layoutMeasurement}=e.nativeEvent;const range=contentSize.height-layoutMeasurement.height;if(range>0&&contentOffset.y>0)onProgress(100*contentOffset.y/range);}}
  scrollEventThrottle={250}
  ListEmptyComponent={<Text style={{padding:16,color:'#555'}}>{emptyLabel}</Text>}
  renderItem={({item})=><View>{item.images.map((pic,i)=>{
   const ratio=pic.width>0&&pic.height>0?pic.width/pic.height:0.7;
   const safeRatio=Math.max(0.08,Math.min(8,ratio));
   return <Image key={pic.id+':'+i} source={{uri:pic.imageUrl}} resizeMode="stretch"
     style={{width:width,aspectRatio:safeRatio,backgroundColor:'#fff'}} accessibilityLabel={`Page image ${i+1}`}/>;
  })}</View>}/>
}
