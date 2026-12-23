import type {ReadingProgress, ProgressStoryType} from './progressTypes';
export function createHistoryCache(now=Date.now,ttl=30000){
 const entries=new Map<ProgressStoryType,{items:ReadingProgress[];at:number}>();
 return {get(type:ProgressStoryType){const e=entries.get(type);return e&&now()-e.at<ttl?e.items.slice():null;},put(type:ProgressStoryType,items:ReadingProgress[]){entries.set(type,{items:items.slice(0,30),at:now()});},clear(){entries.clear();}};
}
