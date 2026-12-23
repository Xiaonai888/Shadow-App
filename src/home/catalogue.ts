export type Novel = { id: string; title: string; cover: string | null; author: string };
export const FETCH_INTERVAL = 60_000;
export const CACHE_TTL = 15 * 60_000;
const API = 'https://shadow-backend-kucw.onrender.com';
const cache = new Map<string, { at: number; items: Novel[] }>();
export const storyLanguages = {km:'Khmer',en:'English',zh:'Chinese',ja:'Japanese',ko:'Korean'} as const;
export type StoryLanguage = keyof typeof storyLanguages;
function httpsImage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; } catch { return null; }
}
export function parseCatalogue(data: unknown): Novel[] {
  if (!data || typeof data !== 'object') throw new Error('INVALID_RESPONSE');
  const result = data as {ok?:unknown;stories?:unknown};
  if (result.ok !== true || !Array.isArray(result.stories)) throw new Error('INVALID_RESPONSE');
  const seen = new Set<string>();
  return result.stories.slice(0,9).flatMap((item): Novel[] => {
    if (!item || item.is_adult !== false || item.story_type !== 'novel' || typeof item.id !== 'string' || typeof item.title !== 'string' || seen.has(item.id)) return [];
    seen.add(item.id);
    return [{id:item.id,title:item.title,cover:httpsImage(item.cover_url),author:typeof item.author_page?.page_name === 'string' ? item.author_page.page_name : ''}];
  });
}
export async function loadStories(language: StoryLanguage, signal: AbortSignal, force=false): Promise<Novel[]> {
  const key = storyLanguages[language];
  const saved = cache.get(key);
  if (!force && saved && Date.now()-saved.at < CACHE_TTL) return saved.items;
  const response = await fetch(API + '/api/public/stories?story_type=novel&limit=9&sort=latest&language='+encodeURIComponent(key), {method:'GET',headers:{Accept:'application/json'},credentials:'omit',signal});
  if (!response.ok) throw new Error('HTTP_'+response.status);
  const items = parseCatalogue(await response.json());
  if (!signal.aborted) cache.set(key,{at:Date.now(),items});
  return items;
}
