import {defaultReaderPreferences,normalizeReaderPreferences,type ReaderPreferences} from './readerPreferences';
export interface ReaderPreferenceStorage {getItemAsync(key:string):Promise<string|null>;setItemAsync(key:string,value:string):Promise<void>}
export function createReaderPreferenceStore(storage:ReaderPreferenceStorage){
 const key='shadow.reader.preferences.v1';let queue:Promise<void>=Promise.resolve();
 return {async load():Promise<ReaderPreferences>{await queue;try{const raw=await storage.getItemAsync(key);return raw?normalizeReaderPreferences(JSON.parse(raw)):{...defaultReaderPreferences};}catch{return {...defaultReaderPreferences};}},save(value:ReaderPreferences){const data=JSON.stringify(normalizeReaderPreferences(value));const job=queue.then(()=>storage.setItemAsync(key,data));queue=job.catch(()=>{});return job;}};
}
