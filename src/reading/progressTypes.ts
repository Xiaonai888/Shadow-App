// Web ContinueReadingSection; Backend readingProgress.controller f89ad60b78defebe10068e48b2cc667e7d1344b8.
export type ProgressStoryType = ''|'novel'|'manga'|'chat_story';
export type ReadingProgress = {storyId:string;episodeId:string;title:string;image:string|null;current:number;total:number;percent:number;storyType:string};
export type ReaderSession = {accountId:string;token:string};
