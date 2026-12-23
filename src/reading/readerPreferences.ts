export type ReaderColor = 'white'|'sepia'|'dark';
export type ReaderPreferences = {fontSize:number;lineSpacing:number;color:ReaderColor};
export const defaultReaderPreferences:ReaderPreferences={fontSize:18,lineSpacing:2,color:'white'};
export function normalizeReaderPreferences(input:unknown):ReaderPreferences {
 const x=input && typeof input==='object'?input as Partial<ReaderPreferences>:{};
 const clamp=(v:unknown,min:number,max:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
 return {fontSize:Math.round(clamp(x.fontSize,14,30,18)),lineSpacing:Math.round(clamp(x.lineSpacing,1.4,2.4,2)*10)/10,color:x.color==='sepia'||x.color==='dark'?x.color:'white'};
}
export const readerPalette={white:{background:'#ffffff',text:'#111827'},sepia:{background:'#f5ead6',text:'#352b20'},dark:{background:'#171717',text:'#e5e5e5'}} as const;
