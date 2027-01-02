import { redisCommand, redisConfig, redisPipeline, toInt } from "@/lib/redis-rest";

/* Jesus TV fellowship (Jason, Jan 1, 2027): Amen hearts + comments.
   Amen: anonymous aggregate by video id only, one tap per device
   (device remembers; server stores no identity). Visible count is
   Jason's ruling — family seeing family said Amen.
   Comments: held pending for Jason's review before anything public.
   Prayer requests: separate private queue, never published. */

const AMENS = "hb:tvamens";
const approvedKey = (v: string) => `hb:tvcomments:approved:${v}`;
const PENDING = "hb:tvcomments:pending";
const PRAYER = "hb:tvcomments:prayer";

export interface TvComment { id: string; videoId: string; name: string; text: string; at: string; prayer?: boolean }

export async function readCommunity(videoId: string) {
  const cfg = redisConfig(); if (!cfg) return null;
  const [amens, raw] = await redisPipeline(cfg, [["HGET", AMENS, videoId], ["LRANGE", approvedKey(videoId), 0, 49]]);
  const comments: TvComment[] = [];
  if (Array.isArray(raw)) for (const s of raw) { try { const c = JSON.parse(String(s)); if (c?.text) comments.push({ id: String(c.id||""), videoId, name: String(c.name||"Family"), text: String(c.text), at: String(c.at||"") }); } catch {} }
  return { amens: toInt(amens), comments };
}
export async function addAmen(videoId: string) {
  const cfg = redisConfig(); if (!cfg) return null;
  const n = await redisCommand(cfg, ["HINCRBY", AMENS, videoId, 1]);
  return toInt(n);
}
export async function queueComment(c: TvComment) {
  const cfg = redisConfig(); if (!cfg) return false;
  await redisCommand(cfg, ["HSET", PENDING, c.id, JSON.stringify(c)]);
  return true;
}
export async function queuePrayer(c: TvComment) {
  const cfg = redisConfig(); if (!cfg) return false;
  await redisCommand(cfg, ["HSET", PRAYER, c.id, JSON.stringify({ ...c, prayer: true })]);
  return true;
}
export async function listQueue(prayer = false) {
  const cfg = redisConfig(); if (!cfg) return null;
  const flat = await redisCommand(cfg, ["HGETALL", prayer ? PRAYER : PENDING]);
  const out: TvComment[] = [];
  if (Array.isArray(flat)) for (let i=1;i<flat.length;i+=2){ try{out.push(JSON.parse(String(flat[i])))}catch{} }
  return out.sort((a,b)=>a.at.localeCompare(b.at));
}
export async function moderate(id: string, action: "approve"|"remove", prayer=false) {
  const cfg = redisConfig(); if (!cfg) return false;
  const key = prayer ? PRAYER : PENDING;
  const raw = await redisCommand(cfg, ["HGET", key, id]);
  if (typeof raw !== "string" || !raw) return false;
  const c = JSON.parse(raw) as TvComment;
  const cmds: (string|number)[][] = [["HDEL", key, id]];
  if (action === "approve" && !prayer) cmds.unshift(["LPUSH", approvedKey(c.videoId), JSON.stringify({id:c.id,videoId:c.videoId,name:c.name,text:c.text,at:c.at})]);
  await redisPipeline(cfg, cmds);
  return true;
}
