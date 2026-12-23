import {normalizePercent,progressPolicy} from './progressPolicy';
export function createProgressState(now=Date.now){
 const started=now();let highest=0,sent=0,last:number|null=null,pending:number|null=null,closed=false;
 return {observe(value:number){const p=normalizePercent(value);if(!closed&&p!==null)highest=Math.max(highest,p);},begin(){const t=now();if(closed||pending!==null||t-started<progressPolicy.minimumAgeMs||highest<progressPolicy.minimumPercent||highest<=sent||(last!==null&&t-last<progressPolicy.cooldownMs))return null;last=t;pending=highest;return pending;},finish(ok:boolean){if(pending!==null&&ok&&!closed)sent=Math.max(sent,pending);pending=null;},close(){closed=true;},isClosed(){return closed;}};
}
