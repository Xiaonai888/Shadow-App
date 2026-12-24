/** Signed R2 direct PUT only. No bytes sent to Render; only init/finalize JSON. */
import {File} from 'expo-file-system';
import {fetch as nativeFetch} from 'expo/fetch';
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {READER_POST_PER_IMAGE_BYTES,type PreparedReaderPhoto} from './readerPostImagePicker';
const API='https://shadow-backend-kucw.onrender.com/api/media-direct/user';
const httpsImage=(value:unknown)=>typeof value==='string'&&value.length<2200&&/^https:\/\/[^\s?#/]+\//i.test(value);
function requireSignedR2Put(value:unknown):string{
 if(typeof value!=='string'||value.length>4096)throw Error('SIGNED_URL_INVALID');
 let parsed:URL;try{parsed=new URL(value);}catch{throw Error('SIGNED_URL_INVALID');}
 if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port||!/^[-a-z0-9]+\.r2\.cloudflarestorage\.com$/i.test(parsed.hostname)||!parsed.searchParams.has('X-Amz-Signature')||!parsed.searchParams.has('X-Amz-Algorithm'))throw Error('SIGNED_URL_INVALID');
 return value;
}
async function jsonPost(path:string,account:Account,body:object,signal:AbortSignal){
 const response=await fetch(`${API}/${path}`,{
  method:'POST',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json','Content-Type':'application/json'},
  credentials:'omit',body:JSON.stringify(body),signal,
 });
 const data=await response.json().catch(()=>null);
 if(!response.ok||!data||data.ok!==true)throw Error(typeof data?.code==='string'?data.code:`DIRECT_UPLOAD_HTTP_${response.status}`);
 return data as Record<string,unknown>;
}

export async function uploadReaderPostPhoto(account:Account,photo:PreparedReaderPhoto,parentSignal:AbortSignal):Promise<string>{
 if(!account?.token||!photo.uri.startsWith('file://')||photo.mime!=='image/jpeg')throw Error('DIRECT_UPLOAD_INVALID');
 const file=new File(photo.uri);
 const bytes=Number(file.size);
 if(bytes!==photo.bytes||bytes<16||bytes>READER_POST_PER_IMAGE_BYTES)throw Error('PHOTO_SIZE_MISMATCH');
 const lease=sessionRequest(parentSignal,170000);
 try{
  lease.assertCurrent();
  const init=await jsonPost('init',account,{category:'reader_post_image',mime_type:'image/jpeg',file_size:bytes},lease.signal);
  lease.assertCurrent();
  const url=requireSignedR2Put(init.upload_url);
  if(typeof init.upload_token!=='string'||init.upload_token.length<8)throw Error('DIRECT_UPLOAD_TOKEN_MISSING');
  if((init.required_headers as any)?.['Content-Type']!=='image/jpeg')throw Error('DIRECT_UPLOAD_HEADER_MISMATCH');
  // expo/fetch streams a native File; no JS base64 expansion or Render media fallback.
  const response=await nativeFetch(url,{method:'PUT',body:file,headers:{'Content-Type':'image/jpeg'},signal:lease.signal});
  if(!response.ok)throw Error(`DIRECT_R2_PUT_${response.status}`);
  lease.assertCurrent();
  const result=await jsonPost('finalize',account,{upload_token:init.upload_token},lease.signal);
  lease.assertCurrent();
  const imageUrl=result.image_url??result.imageUrl;
  if(!httpsImage(imageUrl))throw Error('DIRECT_UPLOAD_RESULT_INVALID');
  return imageUrl as string;
 }finally{lease.dispose();}
}
