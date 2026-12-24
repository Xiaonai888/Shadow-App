/** Native ordering informed by Web DiscoverPage buildDiscoverTimeline:
 * control priority, newest post prominence, then engagement/recency/following.
 * Backend controls visibility and personalized author candidates. */
import type {DiscoverFeedPost} from './discoverFeedApi';
function timestamp(post:DiscoverFeedPost){const t=Date.parse(post.createdAt);return Number.isFinite(t)?t:0;}
function score(post:DiscoverFeedPost,now:number){
 const ageDays=Math.max(0,now-timestamp(post))/(24*60*60*1000);
 const engagement=post.likes+post.comments*2+post.echoes*3;
 return Math.log1p(engagement)*12+Math.max(0,18-ageDays*0.6)+(post.followed?0:2)-(post.isOwner?12:0);
}
export function buildDiscoverTimeline(author:DiscoverFeedPost[],reader:DiscoverFeedPost[]):DiscoverFeedPost[]{
 const all=[...author,...reader],dedup=new Set<string>();
 const result=all.filter(post=>{const key=`${post.kind}:${post.id}`;if(dedup.has(key))return false;dedup.add(key);return true;});
 const now=Date.now(),newest=result.filter(post=>!post.isOwner).sort((a,b)=>timestamp(b)-timestamp(a))[0];
 return result.sort((a,b)=>{
  if(a.priority!==b.priority)return b.priority-a.priority;
  if(a.priority>0&&b.priority>0)return timestamp(b)-timestamp(a);
  if(a.id===newest?.id&&a.kind===newest.kind)return -1;
  if(b.id===newest?.id&&b.kind===newest.kind)return 1;
  const difference=score(b,now)-score(a,now);
  return Math.abs(difference)>0.000001?difference:timestamp(b)-timestamp(a);
 }).slice(0,70);
}
