export const VIEW_WINDOW_MS=86400000;
export function qualifiesView(length:number,seconds:number,percent:number){return length>0&&Number.isFinite(seconds)&&Number.isFinite(percent)&&seconds>=(length<3000?10:20)&&percent>=(length<3000?60:20);}
