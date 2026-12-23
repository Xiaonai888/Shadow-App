import test from 'node:test';
import assert from 'node:assert/strict';
import {createHistoryCache} from '../../src/reading/historyCache.ts';
import {createHistoryFlight} from '../../src/reading/historyFlight.ts';
import {readingRevision,notifyReadingProgress,subscribeReadingProgress} from '../../src/reading/progressRevision.ts';
test('cache expires and clears',()=>{let now=0;const c=createHistoryCache(()=>now,30);c.put('',[]);assert.deepEqual(c.get(''),[]);now=30;assert.equal(c.get(''),null);c.put('',[]);c.clear();assert.equal(c.get(''),null);});
test('concurrent loads deduplicate',async()=>{const f=createHistoryFlight();let calls=0;const load=async()=>++calls;assert.deepEqual(await Promise.all([f.run('',load),f.run('',load)]),[1,1]);assert.equal(await f.run('',load),2);});
test('revision subscriptions unsubscribe',()=>{let calls=0;const before=readingRevision();const off=subscribeReadingProgress(()=>calls++);notifyReadingProgress();off();notifyReadingProgress();assert.equal(calls,1);assert.equal(readingRevision(),before+2);});
