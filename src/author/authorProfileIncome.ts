import {useEffect,useRef,useState} from 'react';
// Native counterpart of Web src/pages/Author/AuthorProfilePage.jsx income summary.
// Backend: GET /api/authors/me/income?view=profile (requireUser).
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {sessionRequest} from '../auth/sessionRequest';
import type {Account} from '../auth/authTypes';

export type AuthorProfileIncome = {
  todayDiamonds: number;
  thisMonthUsd: number;
  totalGifts: number;
};

const BASE = 'https://shadow-backend-kucw.onrender.com';
const TTL_MS = 3 * 60 * 1000;
let cached: {accountId: string; token: string; until: number; value: AuthorProfileIncome}|null = null;
registerPrivateCleanup(() => { cached = null; });

function safeAmount(value: unknown): number {
  const number = Number(value);
  if ((typeof value !== 'number' && typeof value !== 'string') || !Number.isFinite(number) || number < 0) {
    throw new Error('INVALID_AUTHOR_SUMMARY');
  }
  return number;
}

function object(value: unknown): Record<string,unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('INVALID_AUTHOR_SUMMARY');
  return value as Record<string,unknown>;
}

export function parseAuthorProfileIncome(raw: unknown): AuthorProfileIncome {
  const root = object(raw);
  if (root.ok !== true) throw new Error('INVALID_AUTHOR_SUMMARY');
  const income = object(root.income);
  const gifts = object(root.gifts);
  return {
    todayDiamonds: safeAmount(income.today_diamonds),
    thisMonthUsd: safeAmount(income.this_month_usd),
    totalGifts: safeAmount(gifts.total_received),
  };
}

export async function getAuthorProfileIncome(account: Account, signal: AbortSignal, force = false): Promise<AuthorProfileIncome> {
  if (!account.accountId || !account.token) throw new Error('LOGIN_REQUIRED');
  const now = Date.now();
  if (!force && cached?.accountId === account.accountId && cached.token === account.token && cached.until > now) return cached.value;
  const lease = sessionRequest(signal, 20000);
  try {
    lease.assertCurrent();
    const result = await fetch(`${BASE}/api/authors/me/income?view=profile`, {
      method: 'GET',
      headers: {Accept:'application/json',Authorization:`Bearer ${account.token}`},
      credentials:'omit', signal:lease.signal,
    });
    lease.assertCurrent();
    if (!result.ok) throw new Error(`AUTHOR_SUMMARY_HTTP_${result.status}`);
    const data = parseAuthorProfileIncome(await result.json());
    lease.assertCurrent();
    cached = {accountId:account.accountId,token:account.token,until:Date.now()+TTL_MS,value:data};
    return data;
  } finally {lease.dispose();}
}

// UI hook: bounded and account-scoped, no polling.
type State={account:Account|null;data:AuthorProfileIncome|null;loading:boolean;error:boolean};
/** Only fetch while the owner Author Profile is mounted, not while reader Mine is shown. */
export function useAuthorProfileIncome(account:Account|null){
 const [revision,setRevision]=useState(0);
 const [state,setState]=useState<State>({account:null,data:null,loading:false,error:false});
 const lastRefresh=useRef(0);
 const force=useRef(false);
 useEffect(()=>{
  if(!account){setState({account:null,data:null,loading:false,error:false});return;}
  const controller=new AbortController();const shouldForce=force.current;force.current=false;
  setState({account,data:null,loading:true,error:false});
  getAuthorProfileIncome(account,controller.signal,shouldForce).then(value=>{
   if(!controller.signal.aborted)setState({account,data:value,loading:false,error:false});
  }).catch(()=>{if(!controller.signal.aborted)setState({account,data:null,loading:false,error:true});});
  return ()=>controller.abort();
 },[account,revision]);
 const current=state.account===account?state:{account,data:null,loading:!!account,error:false};
 return {...current,refresh(){if(!account||current.loading||Date.now()-lastRefresh.current<30000)return;lastRefresh.current=Date.now();force.current=true;setRevision(n=>n+1);}};
}
