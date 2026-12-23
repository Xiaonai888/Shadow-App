import {useEffect,useState,useCallback,useRef} from 'react';
import * as SecureStore from 'expo-secure-store';
import {createReaderPreferenceStore} from './readerPreferenceStore';
import {defaultReaderPreferences,normalizeReaderPreferences,type ReaderPreferences} from './readerPreferences';
const store=createReaderPreferenceStore(SecureStore);
export function useReaderPreferences(){
 const [value,setValue]=useState(defaultReaderPreferences),[ready,setReady]=useState(false),[saveError,setSaveError]=useState(false);const current=useRef(value);const revision=useRef(0);const mounted=useRef(false);
 useEffect(()=>{mounted.current=true;let live=true;void store.load().then(v=>{if(live){current.current=v;setValue(v);setReady(true);}});return()=>{live=false;mounted.current=false;};},[]);
 const update=useCallback((patch:Partial<ReaderPreferences>)=>{if(!ready)return;const next=normalizeReaderPreferences({...current.current,...patch});current.current=next;setValue(next);const id=++revision.current;void store.save(next).then(()=>{if(mounted.current&&id===revision.current)setSaveError(false);},()=>{if(mounted.current&&id===revision.current)setSaveError(true);});},[ready]);
 const reset=useCallback(()=>update(defaultReaderPreferences),[update]);return {value,ready,saveError,update,reset};
}
