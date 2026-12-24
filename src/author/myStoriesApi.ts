// Web source: AuthorStoriesPage.jsx and AuthorDashboardPage.jsx; Backend: GET /api/stories/my?view=summary.
// Owner-only, read-only; one local 3-minute cache, no additional network queries.
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {validId} from '../story/storyTypes';

export type OwnedStory = {
  id: string;
  title: string;
  type: 'novel'|'manga'|'chat_story';
  status: string;
  episodes: number;
  views: number;
  likes: number;
  comments: number;
  genre: string;
  cover: string|null;
  updatedAt: string;
};

const ENDPOINT = 'https://shadow-backend-kucw.onrender.com/api/stories/my?view=summary';
const CACHE_TTL = 180000;
let cache: {owner: string;token: string;at: number;items: OwnedStory[]}|null = null;
registerPrivateCleanup(() => {cache = null;});

function count(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)) : 0;
}
function text(value: unknown): string {return typeof value === 'string' ? value.trim() : '';}
function safeImage(value: unknown): string|null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(url) ? url : null;
}
function parseStory(value: unknown): OwnedStory|null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const s = value as Record<string,unknown>;
  if (!validId(s.id) || !['novel','manga','chat_story'].includes(text(s.story_type))) return null;
  const type = s.story_type as OwnedStory['type'];
  const status = text(s.status).toLowerCase();
  return {
    id:s.id,
    title:text(s.title), type, status,
    episodes:count(s.total_episodes), views:count(s.total_views),
    likes:count(s.total_likes), comments:count(s.total_comments),
    genre:text(s.main_genre), cover:safeImage(s.cover_url),
    updatedAt:text(s.updated_at) || text(s.created_at),
  };
}
export async function loadMyStories(account: Account,signal: AbortSignal,force=false): Promise<OwnedStory[]> {
  if (!account.accountId || !account.token) throw Error('LOGIN_REQUIRED');
  const hit = cache;
  if (!force && hit?.owner === account.accountId && hit.token === account.token && Date.now()-hit.at<CACHE_TTL) return hit.items;
  const request=sessionRequest(signal);
  try {
    request.assertCurrent();
    const response=await fetch(ENDPOINT,{headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},credentials:'omit',signal:request.signal});
    request.assertCurrent();
    if (!response.ok) throw Error(`STORIES_HTTP_${response.status}`);
    const body:unknown=await response.json();
    request.assertCurrent();
    if (!body || typeof body!=='object' || (body as any).ok!==true || !Array.isArray((body as any).stories)) throw Error('INVALID_STORIES_RESPONSE');
    const items:OwnedStory[]=[];
    const seen=new Set<string>();
    for (const raw of (body as any).stories as unknown[]) {
      const parsed=parseStory(raw);
      if (parsed&&!seen.has(parsed.id)) {seen.add(parsed.id);items.push(parsed);}
    }
    request.assertCurrent();
    cache={owner:account.accountId,token:account.token,at:Date.now(),items};
    return items;
  } finally {request.dispose();}
}
