// Node 22+: node --experimental-strip-types --experimental-specifier-resolution=node --test tests/auth/sessionLifecycle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {SessionLifecycle} from '../../src/auth/sessionLifecycle.ts';
import {SessionOperation} from '../../src/auth/sessionOperation.ts';
test('rotation cancels old private work',()=>{const life=new SessionLifecycle();const old=life.snapshot();life.rotate();assert.equal(old.signal.aborted,true);assert.equal(life.current(old.generation),false);assert.equal(life.snapshot().signal.aborted,false);});
test('storage operations cannot overlap and recover from failure',async()=>{const lock=new SessionOperation();let release;const first=lock.run(()=>new Promise(resolve=>{release=resolve;}));await assert.rejects(lock.run(async()=>1),/ACCOUNT_BUSY/);release();await first;await assert.rejects(lock.run(async()=>{throw Error('failure');}),/failure/);assert.equal(await lock.run(async()=>42),42);});
