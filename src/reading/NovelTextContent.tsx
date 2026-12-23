import React,{useMemo} from 'react';
import {Text,View} from 'react-native';
import {parseNovelText} from './novelTextParser';
import {readerPalette,type ReaderPreferences} from './readerPreferences';
export function NovelTextContent({content,preferences,unsupportedLabel}:{content:string;preferences:ReaderPreferences;unsupportedLabel:string}){
 const doc=useMemo(()=>parseNovelText(content),[content]);const color=readerPalette[preferences.color].text;
 const style={color,fontSize:preferences.fontSize,lineHeight:preferences.fontSize*preferences.lineSpacing};
 if(doc.kind==='unsupported')return <Text style={style}>{unsupportedLabel}</Text>;
 return <View style={{gap:preferences.fontSize}}>{doc.paragraphs.map((p,i)=><Text key={i} style={[style,{textAlign:p.align}]}>{p.runs.map((r,j)=><Text key={j} style={{fontWeight:r.bold?'bold':'normal',fontStyle:r.italic?'italic':'normal',textDecorationLine:r.underline?'underline':'none'}}>{r.text}</Text>)}</Text>)}</View>;
}
