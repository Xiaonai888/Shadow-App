/** Server-authorized episode payloads. Never treat a public preview as an entitlement. */
export type MangaImage = {id:string;imageUrl:string;width:number;height:number};
export type MangaPage = {id:string;images:MangaImage[]};
export type ChatCharacter = {id:string;nickname:string;avatarUrl:string|null;isLead:boolean;chatSide:string};
export type ChatMessage = {id:string;type:string;characterId:string;text:string;imageUrl:string|null};
export type ChatDocument = {leadCharacterId:string;characters:ChatCharacter[];messages:ChatMessage[]};
export type EpisodeRead = {
 storyId:string;episodeId:string;storyTitle:string;title:string;content:string;authorNote:string;
 format?:'novel'|'manga'|'chat_story';pages?:MangaPage[];chat?:ChatDocument;
};
export type EpisodeResult = {kind:'ready';episode:EpisodeRead}|{kind:'login'|'locked'|'unsupported'|'unavailable'};
