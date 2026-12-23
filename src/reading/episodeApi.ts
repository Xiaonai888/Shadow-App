import {validId} from '../story/storyTypes';
import type {Account} from '../auth/authTypes';
import type {EpisodeResult} from './episodeTypes';
import {parseEpisode} from './episodeParser';
import {classifyEpisodeHttpStatus} from './episodeHttpStatus';
import {sessionRequest} from '../auth/sessionRequest';

const BASE = 'https://shadow-backend-kucw.onrender.com/api/public/stories/';

export async function readEpisode(account: Account | null, storyId: string, episodeId: string,
  signal: AbortSignal): Promise<EpisodeResult> {
  if (!account?.token || !validId(account.accountId)) return {kind: 'login'};
  if (!validId(storyId) || !validId(episodeId)) return {kind: 'unavailable'};
  const request = sessionRequest(signal);
  try {
    request.assertCurrent();
    const response = await fetch(`${BASE}${storyId}/episodes/${episodeId}`, {
      method: 'GET',
      headers: {Accept: 'application/json', Authorization: `Bearer ${account.token}`},
      credentials: 'omit',
      signal: request.signal,
    });
    request.assertCurrent();
    const known = classifyEpisodeHttpStatus(response.status);
    if (known) return known;
    if (!response.ok) throw new Error('EPISODE_REQUEST_FAILED');
    const data: unknown = await response.json();
    request.assertCurrent();
    return classifyEpisodeHttpStatus(response.status, data) ?? parseEpisode(data, storyId, episodeId);
  } finally {
    request.dispose();
  }
}
