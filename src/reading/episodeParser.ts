import type {EpisodeResult} from './episodeTypes';
import {validId} from '../story/storyTypes';

// Only the Backend is authoritative for reading rights. Never infer an unlock
// from is_locked, the chapter number, or a public catalogue entry.
export function parseEpisode(data: unknown, storyId: string, episodeId: string): EpisodeResult {
  if (!validId(storyId) || !validId(episodeId) || !data || typeof data !== 'object' || Array.isArray(data)) {
    return {kind: 'unavailable'};
  }
  const response = data as Record<string, unknown>;
  if (response.ok !== true) return {kind: 'unavailable'};
  if (response.locked === true) return {kind: 'locked'};
  if (response.locked !== false) return {kind: 'unavailable'};

  const s = response.story;
  const e = response.episode;
  if (!s || typeof s !== 'object' || Array.isArray(s) ||
      !e || typeof e !== 'object' || Array.isArray(e)) return {kind: 'unavailable'};
  const story = s as Record<string, unknown>;
  const episode = e as Record<string, unknown>;

  // Story-level visibility and chapter ownership must match the request.
  if (story.id !== storyId || episode.id !== episodeId || episode.story_id !== storyId ||
      story.is_adult !== false || episode.is_adult === true ||
      episode.is_locked !== false ||
      (story.status != null && story.status !== 'published') ||
      (episode.status != null && episode.status !== 'published')) return {kind: 'unavailable'};

  if (story.story_type !== 'novel') return {kind: 'unsupported'};
  if (typeof episode.content !== 'string') return {kind: 'unsupported'};
  const content = episode.content;
  // Rich markup, JSON blocks and embedded media need a separate, verified renderer.
  // Plain text must not be silently reformatted or interpreted as HTML.
  if (/<\/?[a-z][^>]*>/i.test(content) || /^\s*[\[{]/.test(content)) {
    return {kind: 'unsupported'};
  }
  if (!content.trim() || typeof episode.title !== 'string' || !episode.title.trim() ||
      typeof story.title !== 'string' || !story.title.trim()) return {kind: 'unavailable'};

  const rawNote = episode.author_note;
  const authorNote = typeof rawNote === 'string' && !/<\/?[a-z][^>]*>/i.test(rawNote) ? rawNote : '';
  return {kind: 'ready', episode: {storyId, episodeId, storyTitle: story.title,
    title: episode.title, content, authorNote}};
}
