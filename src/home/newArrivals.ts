import type {StoryLanguage} from './catalogue';
import {cachedShelf,loadShelf,shelfKey,type StoryType} from './homeShelfCache';
const query='limit=24&sort=latest';
export const cachedNewArrivals=(lang:StoryLanguage,type:StoryType='novel')=>cachedShelf(shelfKey(lang,type,query));
export const loadNewArrivals=(lang:StoryLanguage,type:StoryType='novel')=>loadShelf(lang,type,query,12,'new');
