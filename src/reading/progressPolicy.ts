export const progressPolicy={minimumAgeMs:15000,minimumPercent:5,cooldownMs:60000} as const;
export function normalizePercent(value:number):number|null{return Number.isFinite(value)?Math.max(0,Math.min(100,Math.floor(value))):null;}
