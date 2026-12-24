/** Device-only photo preparation for Reader Posts. Native dependencies are installed
 * separately with `npx expo install expo-image-picker expo-image-manipulator expo-file-system`.
 * Nothing is sent over the network until the user presses Publish. */
import * as ImagePicker from 'expo-image-picker';
import {ImageManipulator,SaveFormat} from 'expo-image-manipulator';
import {File} from 'expo-file-system';

export const READER_POST_IMAGE_LIMIT=5;
export const READER_POST_TOTAL_BYTES=800*1024;
export const READER_POST_PER_IMAGE_BYTES=220*1024;
export type PreparedReaderPhoto={id:string;uri:string;bytes:number;mime:'image/jpeg'};

export function validateReaderPhotos(photos:PreparedReaderPhoto[]){
 if(photos.length>READER_POST_IMAGE_LIMIT)throw Error('PHOTO_COUNT_LIMIT');
 if(photos.some(photo=>photo.bytes<16||photo.bytes>READER_POST_PER_IMAGE_BYTES))throw Error('PHOTO_SIZE_LIMIT');
 if(photos.reduce((n,photo)=>n+photo.bytes,0)>READER_POST_TOTAL_BYTES)throw Error('PHOTO_TOTAL_LIMIT');
}

async function prepare(asset:ImagePicker.ImagePickerAsset):Promise<PreparedReaderPhoto>{
 if(!asset.uri||(asset.type&&asset.type!=='image')||!/^file:\/\//.test(asset.uri))throw Error('PHOTO_INVALID');
 if(!asset.width||!asset.height||asset.width<1||asset.height<1)throw Error('PHOTO_INVALID');
 // Always re-encode locally to JPEG to make HEIC/PNG/iOS WebP capability irrelevant.
 // Preserve aspect and never upscale.  The app does not use a WebP-only compressor.
 const scale=Math.min(1,1080/asset.width,1350/asset.height);
 const baseW=Math.max(1,Math.round(asset.width*scale));
 const baseH=Math.max(1,Math.round(asset.height*scale));
 for(const downscale of [1,0.82,0.64,0.48]){
  for(const quality of [0.82,0.64,0.48]){
   const context=ImageManipulator.manipulate(asset.uri,{maxWidth:1080,maxHeight:1350});
   context.resize({width:Math.max(1,Math.round(baseW*downscale)),height:Math.max(1,Math.round(baseH*downscale))});
   const rendered=await context.renderAsync();
   const saved=await rendered.saveAsync({format:SaveFormat.JPEG,compress:quality});
   const file=new File(saved.uri);
   const size=Number(file.size);
   if(Number.isFinite(size)&&size>=16&&size<=READER_POST_PER_IMAGE_BYTES){
    return {id:saved.uri,uri:saved.uri,bytes:size,mime:'image/jpeg'};
   }
  }
 }
 throw Error('PHOTO_COMPRESSION_LIMIT');
}

/** Returns null if picker was cancelled, otherwise only validated prepared photos.
 * The caller merges photos with existing selection and validates the 800 KiB cap. */
export async function pickReaderPhotos(remaining:number):Promise<PreparedReaderPhoto[]|null>{
 if(remaining<1||remaining>READER_POST_IMAGE_LIMIT)throw Error('PHOTO_COUNT_LIMIT');
 const result=await ImagePicker.launchImageLibraryAsync({
  mediaTypes:['images'],allowsEditing:false,allowsMultipleSelection:true,
  selectionLimit:remaining,quality:1,exif:false,orderedSelection:true,
 });
 if(result.canceled)return null;
 if(!Array.isArray(result.assets)||result.assets.length===0||result.assets.length>remaining)throw Error('PHOTO_COUNT_LIMIT');
 const chosen:PreparedReaderPhoto[]=[];
 for(const asset of result.assets){chosen.push(await prepare(asset));}
 validateReaderPhotos(chosen);
 return chosen;
}
