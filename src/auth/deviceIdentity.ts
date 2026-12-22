import {deviceKeyValid} from './authTypes';
// Native secure storage and cryptographic randomness are injected at integration.
// Never generate a new identity for each login or fall back to Math.random.
export interface IdentityStore{read():Promise<string|null>;write(key:string):Promise<void>;randomBytes():Promise<Uint8Array>}
export function createDeviceIdentity(store:IdentityStore){let pending:Promise<string>|null=null;return ()=>{if(pending)return pending;pending=(async()=>{const saved=await store.read();if(saved!==null){if(!deviceKeyValid(saved))throw Error('INVALID_DEVICE_IDENTITY');return saved;}const bytes=await store.randomBytes();if(bytes.length!==32)throw Error('INVALID_RANDOM_BYTES');const key=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');await store.write(key);return key;})().finally(()=>{pending=null});return pending;};}
