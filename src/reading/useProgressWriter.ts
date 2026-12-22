import {useEffect,useMemo} from 'react';
import type {ReaderSession} from './progressTypes';
import type {EpisodeRead} from './episodeTypes';
import {createProgressWriteGate} from './progressWriteGate';
// Call only with the successful authorized episode and active account.
export function useProgressWriter(session:ReaderSession|null,episode:EpisodeRead|null){
 const gate=useMemo(()=>session&&episode?createProgressWriteGate(session,episode):null,[session?.accountId,session?.token,episode?.storyId,episode?.episodeId]);
 useEffect(()=>()=>gate?.close(),[gate]);
 return gate;
}
