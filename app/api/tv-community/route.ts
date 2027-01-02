import { NextResponse } from "next/server";
import { addAmen, listQueue, moderate, queueComment, queuePrayer, readCommunity } from "@/lib/tv-community-store";
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };
const VID = /^[A-Za-z0-9_-]{6,20}$/;
const BLOCK = /\b(fuck|shit|bitch|bastard|damn you|hate you|kill yourself)\b/i;
function clean(s: unknown, max: number) { return typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : ""; }
function isModerator(req: Request) {
  const token = process.env.TV_MODERATION_TOKEN;
  if (!token) return false;
  const got = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (got.length !== token.length) return false;
  let diff = 0; for (let i=0;i<token.length;i++) diff |= got.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("queue")) {
    if (!process.env.TV_MODERATION_TOKEN) return NextResponse.json({ ok:false, error:"moderation token not set" }, { status:503, headers:NO_STORE });
    if (!isModerator(req)) return NextResponse.json({ ok:false }, { status:401, headers:NO_STORE });
    const prayer = url.searchParams.get("queue") === "prayer";
    const items = await listQueue(prayer);
    return NextResponse.json({ ok:true, items: items ?? [] }, { headers:NO_STORE });
  }
  const video = url.searchParams.get("video") || "";
  if (!VID.test(video)) return NextResponse.json({ ok:false }, { status:400, headers:NO_STORE });
  try { const data = await readCommunity(video); return NextResponse.json({ ok:true, live: !!data, amens: data?.amens ?? 0, comments: data?.comments ?? [] }, { headers:NO_STORE }); }
  catch { return NextResponse.json({ ok:true, live:false, amens:0, comments:[] }, { headers:NO_STORE }); }
}
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok:false }, { status:400 }); }
  const video = clean(body.video, 20);
  if (!VID.test(video)) return NextResponse.json({ ok:false }, { status:400 });
  try {
    if (body.action === "amen") {
      const amens = await addAmen(video);
      if (amens === null) return NextResponse.json({ ok:false, live:false }, { status:503 });
      return NextResponse.json({ ok:true, amens }, { headers:NO_STORE });
    }
    if (body.action === "comment") {
      if (clean(body.website, 100)) return NextResponse.json({ ok:true, held:true }); // honeypot
      const text = clean(body.text, 500);
      const name = clean(body.name, 40) || "Family";
      if (text.length < 2) return NextResponse.json({ ok:false, error:"Write a little more, family." }, { status:400 });
      if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|tv)\b/i.test(text)) return NextResponse.json({ ok:false, error:"No links here, family — just your words." }, { status:400 });
      if (BLOCK.test(text) || BLOCK.test(name)) return NextResponse.json({ ok:false, error:"Keep it kind and prayerful, family." }, { status:400 });
      const c = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`, videoId: video, name, text, at: new Date().toISOString() };
      const ok = body.prayer === true ? await queuePrayer(c) : await queueComment(c);
      if (!ok) return NextResponse.json({ ok:false, live:false }, { status:503 });
      return NextResponse.json({ ok:true, held:true, prayer: body.prayer === true }, { headers:NO_STORE });
    }
  } catch { return NextResponse.json({ ok:false }, { status:503 }); }
  return NextResponse.json({ ok:false }, { status:400 });
}
export async function PATCH(req: Request) {
  if (!process.env.TV_MODERATION_TOKEN) return NextResponse.json({ ok:false, error:"moderation token not set" }, { status:503 });
  if (!isModerator(req)) return NextResponse.json({ ok:false }, { status:401 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok:false }, { status:400 }); }
  const id = clean(body.id, 80);
  const action = body.action === "approve" ? "approve" : body.action === "remove" ? "remove" : null;
  if (!id || !action) return NextResponse.json({ ok:false }, { status:400 });
  const ok = await moderate(id, action, body.prayer === true);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404, headers:NO_STORE });
}
