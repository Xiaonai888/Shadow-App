import {validId} from '../story/storyTypes';

/** GET /api/authors/me?include_works=0 - owner-only read model. */
export type MyAuthorProfile = {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar: string;
  cover: string;
  status: string;
  storyCount: number;
  followerCount: number;
};

export type MyAuthorProfileResult =
  | {kind: 'profile'; value: MyAuthorProfile}
  | {kind: 'no-page'};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const safeText = (value: unknown, max = 500): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const imageUrl = (value: unknown): string => {
  const url = safeText(value, 2048);
  // URLs in native Image must have an explicit safe network scheme.
  return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(url) ? url : '';
};

const nonnegativeCount = (value: unknown): number => {
  const number = typeof value === 'number' ? value : typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(Number.MAX_SAFE_INTEGER, Math.floor(number));
};

export function parseMyAuthorProfile(data: unknown, ownerId: string): MyAuthorProfileResult {
  if (!validId(ownerId) || !isRecord(data) || data.ok !== true) {
    throw new Error('INVALID_AUTHOR_RESPONSE');
  }

  if (data.has_author_page === false && data.author_page === null) {
    return {kind: 'no-page'};
  }

  if (data.has_author_page !== true || !isRecord(data.author_page)) {
    throw new Error('INVALID_AUTHOR_RESPONSE');
  }

  const page = data.author_page;
  if (page.user_id !== ownerId || !validId(page.id)) {
    throw new Error('AUTHOR_OWNER_MISMATCH');
  }

  const name = safeText(page.page_name, 160);
  if (!name) throw new Error('INVALID_AUTHOR_RESPONSE');

  return {
    kind: 'profile',
    value: {
      id: page.id,
      name,
      username: safeText(page.page_username, 120),
      bio: safeText(page.bio, 5000),
      avatar: imageUrl(page.avatar_url),
      cover: imageUrl(page.cover_url),
      status: safeText(page.status, 80),
      storyCount: nonnegativeCount(page.total_stories),
      followerCount: nonnegativeCount(page.total_followers),
    },
  };
}
