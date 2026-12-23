import type {ReaderSession} from './progressTypes';
import type {EpisodeRead} from './episodeTypes';
import {writeReadingProgress} from './progressWriteApi';
import {createProgressCommit} from './progressCommit';
import {invalidateHistory} from './historyRuntime';
import {notifyReadingProgress} from './progressRevision';
export function createProgressWriteGate(session:ReaderSession,episode:EpisodeRead,now=Date.now){
 return createProgressCommit(value=>writeReadingProgress(session,episode,value),()=>{invalidateHistory();notifyReadingProgress();},now);
}
