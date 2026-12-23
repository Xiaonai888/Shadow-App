import {createHistoryCache} from './historyCache';
import {createHistoryFlight} from './historyFlight';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import type {ReadingProgress,ReaderSession,ProgressStoryType} from './progressTypes';
import {loadReadingProgress} from './progressApi';
import {sessionRequest} from '../auth/sessionRequest';
const cache=createHistoryCache(),flight=createHistoryFlight<ReadingProgress[]>();
let owner:ReaderSession|null=null;
function reset(){owner=null;cache.clear();flight.clear();}
registerPrivateCleanup(reset);
export function invalidateHistory(){cache.clear();}
export async function readHistory(session:ReaderSession,type:ProgressStoryType){
 if(owner?.accountId!==session.accountId||owner?.token!==session.token){reset();owner=session;}
 const scope=owner;const hit=cache.get(type);if(hit)return hit;
 return flight.run(type,async()=>{const req=sessionRequest();try{req.assertCurrent();const items=await loadReadingProgress(session,type,req.signal);req.assertCurrent();if(owner!==scope)throw Error('CANCELLED');cache.put(type,items);return items;}finally{req.dispose();}});
}
