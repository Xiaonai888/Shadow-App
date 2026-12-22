import type {StoryLanguage} from './catalogue';
import {cachedShelf,loadShelf,shelfKey,type StoryType} from './homeShelfCache';
export const rankingTabs=['bestSellers','mostReads','risingStars','romance','lgbtq','completed'] as const;
export type RankingTab=typeof rankingTabs[number];
const queries:Record<RankingTab,string>={bestSellers:'sort=popular',mostReads:'sort=trending',risingStars:'sort=updated',romance:'sort=popular&genre=Romance',lgbtq:'sort=popular&genre=LGBTQ%2B',completed:'sort=popular&story_status=Completed'};
const query=(tab:RankingTab)=>'limit=6&view=home_card&'+queries[tab];
export const cachedRanking=(lang:StoryLanguage,tab:RankingTab,type:StoryType='novel')=>cachedShelf(shelfKey(lang,type,query(tab)));
export const loadRanking=(lang:StoryLanguage,tab:RankingTab,type:StoryType='novel')=>loadShelf(lang,type,query(tab),6,tab==='completed'?'completed':'ranking');
