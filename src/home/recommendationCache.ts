/**
 * Shadow App Stage 3F — scoped, bounded, read-only home recommendation cache.
 * Sources: Web src/services/homeDailyPicksData.js @ d6a12125;
 * Web src/services/smartDistribution/distributionApi.js @ 13742043;
 * Backend src/controllers/storyDistributionPool.controller.js @ 9aff7be1.
 * No credentials, personalized data, view writes, or content-version polling.
 * Integrate only after feature-registry.json and navigation are updated in a later batch.
 */
import {storyLanguages, type StoryLanguage} from './catalogue';

export type RecommendationType = '' | 'novel' | 'manga' | 'chat_story';
export type PublicStory = {
  id: string; title: string; cover_url?: string | null;
  landscape_thumbnail_url?: string | null; main_genre?: string | null;
  story_type?: string | null; story_status?: string | null;
  tags?: string[] | null; total_episodes?: number | null;
  total_views?: number | null; total_likes?: number | null;
  created_at?: string | null; updated_at?: string | null;
  last_episode_published_at?: string | null; is_completed?: boolean;
  is_adult: false;
};

export const RECOMMENDATION_API = 'https://shadow-backend-kucw.onrender.com';
export const RECOMMENDATION_TTL_MS = 6 * 60 * 60_000;
export const RECOMMENDATION_REQUEST_TIMEOUT_MS = 20_000;
const FAILURE_COOLDOWN_MS = 60_000;
const MAX_KEYS = 16;
const MAX_ROWS = 72;
type Entry = {rows: PublicStory[]; at: number; failedAt: number; pending?: Promise<PublicStory[]>};
const entries = new Map<string, Entry>();

export function normalizeRecommendationType(value: string = ''): RecommendationType {
  return value === 'novel' || value === 'manga' || value === 'chat_story' ? value : '';
}
export function recommendationScope(section: 'daily' | 'distribution', language: StoryLanguage, type: RecommendationType): string {
  return `${section}:${language}:${type || 'all'}`;
}
export function publicLanguage(language: StoryLanguage): string {return storyLanguages[language];}
export function publicImage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {const parsed = new URL(value);return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : null;}
  catch {return null;}
}
export function sanitizePublicStories(value: unknown, type: RecommendationType, limit = MAX_ROWS): PublicStory[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  const result: PublicStory[] = [];
  for (const row of value) {
    if (!row || typeof row !== 'object') continue;
    // Anonymous App has no verified age claim. A missing is_adult flag fails closed.
    if (row.is_adult !== false || typeof row.id !== 'string' || !row.id || ids.has(row.id)) continue;
    if (typeof row.title !== 'string' || (type && row.story_type !== type)) continue;
    if (Number(row.total_episodes ?? 0) < 1) continue;
    ids.add(row.id);
    result.push(row as PublicStory);
    if (result.length >= Math.min(MAX_ROWS, Math.max(0, limit))) break;
  }
  return result;
}
export function cachedRecommendations(key: string): PublicStory[] | null {
  const entry = entries.get(key);
  return entry && Date.now() - entry.at < RECOMMENDATION_TTL_MS ? entry.rows : null;
}
export function lastRecommendations(key: string): PublicStory[] | null {return entries.get(key)?.rows ?? null;}

export async function fetchPublicRecommendations(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {method:'GET',headers:{Accept:'application/json'},credentials:'omit',signal});
  if (!response.ok) throw new Error(`HTTP_${response.status}`);
  const body: unknown = await response.json();
  if (!body || typeof body !== 'object' || (body as {ok?:unknown}).ok !== true) throw new Error('INVALID_RESPONSE');
  return body;
}
export async function requestRecommendationRows(key: string, loader: (signal: AbortSignal) => Promise<PublicStory[]>): Promise<PublicStory[]> {
  const now = Date.now();
  const saved = entries.get(key);
  if (saved && now - saved.at < RECOMMENDATION_TTL_MS) return saved.rows;
  if (saved?.pending) return saved.pending;
  if (saved?.failedAt && now - saved.failedAt < FAILURE_COOLDOWN_MS) {
    if (saved.rows.length) return saved.rows;
    throw new Error('COOLDOWN');
  }
  const entry: Entry = saved || {rows:[],at:0,failedAt:0};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RECOMMENDATION_REQUEST_TIMEOUT_MS);
  const promise = (async () => {
    try {
      const rows = (await loader(controller.signal)).slice(0, MAX_ROWS);
      entry.rows = rows; entry.at = Date.now(); entry.failedAt = 0;
      return rows;
    } catch (error) {
      entry.failedAt = Date.now();
      if (entry.at > 0) return entry.rows; // stale-while-error (public data only)
      if (controller.signal.aborted) throw new Error('TIMEOUT');
      throw error;
    } finally {clearTimeout(timer); entry.pending = undefined;}
  })();
  entry.pending = promise;
  if (!entries.has(key) && entries.size >= MAX_KEYS) {
    const oldest = [...entries.keys()].find(k => !entries.get(k)?.pending);
    if (oldest) entries.delete(oldest);
  }
  entries.set(key, entry);
  return promise;
}
