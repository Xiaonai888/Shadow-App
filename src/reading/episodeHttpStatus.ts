import type {EpisodeResult} from './episodeTypes';

// Backend ownership and entitlement checks must remain authoritative.
export function classifyEpisodeHttpStatus(status: number, body?: unknown): EpisodeResult | null {
  if (status === 401) return {kind: 'login'};
  if (status === 423) return {kind: 'locked'};
  if (status === 403 || status === 404 || status === 410) return {kind: 'unavailable'};
  if (status >= 200 && status < 300) {
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      const response = body as Record<string, unknown>;
      if (response.ok === false && response.code === 'LOGIN_REQUIRED') return {kind: 'login'};
      if (response.locked === true || response.code === 'EPISODE_LOCKED') return {kind: 'locked'};
    }
    return null;
  }
  return null;
}
