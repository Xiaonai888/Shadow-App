export const periods = ['today','7d','28d','30d'] as const;
export type Period = typeof periods[number];
export const overviewKeys = ['stories','episodes','followers','posts','story_views','monthly_gifts'] as const;
export const totalKeys = ['page_views','story_reads','interactions','new_followers','comments'] as const;
export type Dashboard = {period:Period; from:string; to:string; overview:Record<typeof overviewKeys[number],number>; totals:Record<typeof totalKeys[number],number>};
function obj(x:unknown):Record<string,unknown>{if(!x||typeof x!=='object'||Array.isArray(x))throw Error('INVALID_DASHBOARD');return x as Record<string,unknown>;}
function counts<K extends string>(x:unknown,keys:readonly K[]):Record<K,number>{const o=obj(x);const out={} as Record<K,number>;for(const k of keys){const v=o[k];if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw Error('INVALID_COUNT');out[k]=v;}return out;}
export function parseDashboard(x:unknown,owner:string,period:Period):Dashboard{const o=obj(x);if(o.ok!==true||obj(o.author_page).user_id!==owner||o.period!==period)throw Error('INVALID_OWNER_OR_PERIOD');const from=o.date_from,to=o.date_to;if(typeof from!=='string'||typeof to!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)throw Error('INVALID_RANGE');return {period,from,to,overview:counts(o.overview,overviewKeys),totals:counts(o.period_totals,totalKeys)};}
