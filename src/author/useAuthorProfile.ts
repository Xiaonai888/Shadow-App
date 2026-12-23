import {useCallback, useEffect, useRef, useState} from 'react';
import type {Account} from '../auth/authTypes';
import type {MyAuthorProfileResult} from './authorProfileTypes';
import {fetchMyAuthorProfile} from './authorProfileApi';

type AuthorState = {owner: Account | null; loading: boolean; error: boolean; result: MyAuthorProfileResult | null};

/** One bounded owner-only request on mount; refresh is manual and cooldown-limited. */
export function useAuthorProfile(account: Account | null) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<AuthorState>({owner: null, loading: false, error: false, result: null});
  const lastRefresh = useRef(0);

  useEffect(() => {
    if (!account) {
      setState({owner: null, loading: false, error: false, result: null});
      return;
    }
    const controller = new AbortController();
    setState({owner: account, loading: true, error: false, result: null});
    fetchMyAuthorProfile(account, controller.signal, revision > 0)
      .then(result => {
        if (!controller.signal.aborted) setState({owner: account, loading: false, error: false, result});
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({owner: account, loading: false, error: true, result: null});
      });
    return () => controller.abort();
  }, [account, revision]);

  const current: AuthorState = state.owner === account
    ? state
    : {owner: account, loading: !!account, error: false, result: null};

  const refresh = useCallback(() => {
    if (!account || current.loading || Date.now() - lastRefresh.current < 15000) return;
    lastRefresh.current = Date.now();
    setRevision(x => x + 1);
  }, [account, current.loading]);

  return {...current, refresh};
}
