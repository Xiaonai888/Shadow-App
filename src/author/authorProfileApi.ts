import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {parseMyAuthorProfile, type MyAuthorProfileResult} from './authorProfileTypes';

const PROFILE_URL = 'https://shadow-backend-kucw.onrender.com/api/authors/me?include_works=0';
const CACHE_MS = 3 * 60 * 1000;
let snapshot: {accountId: string; value: MyAuthorProfileResult; expires: number} | null = null;
registerPrivateCleanup(() => { snapshot = null; });

/** Fetches only the author's own summary; never downloads the full works list. */
export async function fetchMyAuthorProfile(account: Account, signal: AbortSignal, force = false): Promise<MyAuthorProfileResult> {
  if (!account.token) throw new Error('LOGIN_REQUIRED');
  if (!force && snapshot?.accountId === account.accountId && snapshot.expires > Date.now()) {
    return snapshot.value;
  }

  const request = sessionRequest(signal);
  try {
    request.assertCurrent();
    const response = await fetch(PROFILE_URL, {
      method: 'GET',
      headers: {Authorization: `Bearer ${account.token}`, Accept: 'application/json'},
      signal: request.signal,
    });
    request.assertCurrent();
    if (response.status === 401 || response.status === 403) throw new Error('AUTHOR_UNAUTHORIZED');
    if (!response.ok) throw new Error('AUTHOR_FETCH_FAILED');

    const body: unknown = await response.json();
    request.assertCurrent();
    const result = parseMyAuthorProfile(body, account.accountId);
    snapshot = {accountId: account.accountId, value: result, expires: Date.now() + CACHE_MS};
    return result;
  } finally {
    request.dispose();
  }
}
