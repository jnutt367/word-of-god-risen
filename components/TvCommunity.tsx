"use client";
import { useEffect, useState } from "react";
type Comment = { id: string; name: string; text: string; at: string };
/* Amen heart icon only (Jason, Jan 1, 2027): no word on the button,
   visible count beside it — family said Amen. Comments held for
   Jason's review; prayer requests private, never published. */
export default function TvCommunity({ videoId, title }: { videoId: string; title: string }) {
  const [amens, setAmens] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [left, setLeft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [prayer, setPrayer] = useState(false);
  const [note, setNote] = useState("");
  const key = `wogr:tv-amen:${videoId}`;
  useEffect(() => {
    try { setLeft(localStorage.getItem(key) === "1"); } catch {}
    let live = true;
    fetch(`/api/tv-community?video=${encodeURIComponent(videoId)}`, { cache: "no-store" })
      .then(r => r.json()).then(d => { if (!live) return; setAmens(typeof d.amens === "number" ? d.amens : 0); setComments(Array.isArray(d.comments) ? d.comments : []); })
      .catch(() => { if (live) setAmens(0); });
    return () => { live = false; };
  }, [videoId, key]);
  async function amen() {
    if (left || busy) return; setBusy(true);
    try {
      const r = await fetch("/api/tv-community", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "amen", video: videoId }) });
      const d = await r.json(); if (!r.ok) throw new Error();
      setAmens(typeof d.amens === "number" ? d.amens : (amens ?? 0) + 1); setLeft(true);
      try { localStorage.setItem(key, "1"); } catch {}
      setNote("Amen received, family. You are not alone.");
    } catch { setNote("That did not go through — try once more, family."); }
    setBusy(false);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy || text.trim().length < 2) return; setBusy(true); setNote("");
    try {
      const r = await fetch("/api/tv-community", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "comment", video: videoId, name, text, prayer, website: "" }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "");
      setText(""); setNote(prayer ? "Prayer request received privately for Jason, family." : "Thank you, family. Your comment is held for Jason's review before it appears.");
    } catch (err) { setNote(err instanceof Error && err.message ? err.message : "That did not go through — try once more, family."); }
    setBusy(false);
  }
  return (
    <section id="tv-fellowship" data-tv-community="true" aria-label={`Fellowship — ${title}`} className="mt-7 scroll-mt-4 border-t border-cream-100/15 pt-6">
      <h4 className="mb-4 text-2xl font-bold text-cream-100">Amen &amp; comments</h4>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={amen} disabled={busy} aria-pressed={left} aria-label={left ? `Amen left — ${title}` : `Leave an Amen — ${title}`} data-tv-amen-heart="true"
          className="flex h-14 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-full bg-black/50 px-4 text-2xl text-gold-300 ring-1 ring-cream-100/30 transition-colors hover:bg-gold-300 hover:text-vineyard-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 disabled:opacity-70">
          <svg aria-hidden="true" data-tv-vine-heart="true" viewBox="0 0 32 32" className="h-8 w-8 shrink-0" fill={left ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 27.5C8.5 22 4.5 17.6 4.5 12.4 4.5 8.6 7.3 6 10.6 6c2.2 0 4.2 1.2 5.4 3.1C17.2 7.2 19.2 6 21.4 6c3.3 0 6.1 2.6 6.1 6.4 0 5.2-4 9.6-11.5 15.1Z"/><path d="M16 9.1c.2-2.4 1.6-4.2 4-5.1-.1 2.5-1.4 4.4-4 5.1Z" fill="currentColor" stroke="none"/><path d="M16 9.1c-.4-1.7.2-3.2 1.6-4.4" fill="none"/></svg>
          <span className="text-lg font-bold" aria-hidden="true">{amens ?? "…"}</span>
        </button>
        <p className="text-base text-cream-100/85">{amens === 1 ? "1 family member said Amen" : `${amens ?? 0} family said Amen`}</p>
      </div>
      {note && <p role="status" className="mt-3 text-base text-gold-200">{note}</p>}
      <h5 className="mt-7 text-xl font-bold text-cream-100">Comments</h5>
      {comments.length === 0 ? <p className="mt-2 text-base text-cream-100/75">Be the first to fellowship here, family.</p> : (
        <ul className="mt-3 space-y-3">{comments.map(c => (
          <li key={c.id} className="rounded-xl bg-black/30 p-4 ring-1 ring-cream-100/10">
            <p className="font-semibold text-gold-200">{c.name}</p><p className="mt-1 leading-relaxed text-cream-100/90">{c.text}</p>
          </li>))}</ul>
      )}
      <form onSubmit={submit} className="mt-5 space-y-3">
        <label className="block text-base font-semibold text-cream-100">Your name <span className="font-normal text-cream-100/60">(optional)</span>
          <input value={name} onChange={e=>setName(e.target.value)} maxLength={40} autoComplete="name" className="mt-1 min-h-[52px] w-full rounded-xl bg-black/40 px-4 text-lg text-cream-100 ring-1 ring-cream-100/25 focus:outline-none focus:ring-4 focus:ring-gold-300" /></label>
        <label className="block text-base font-semibold text-cream-100">{prayer ? "Private prayer request" : "Your comment"}
          <textarea value={text} onChange={e=>setText(e.target.value)} maxLength={500} rows={3} required className="mt-1 w-full rounded-xl bg-black/40 px-4 py-3 text-lg text-cream-100 ring-1 ring-cream-100/25 focus:outline-none focus:ring-4 focus:ring-gold-300" /></label>
        <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-base text-cream-100/90">
          <input type="checkbox" checked={prayer} onChange={e=>setPrayer(e.target.checked)} className="h-6 w-6 accent-amber-300" />
          Private prayer request for Jason (never published)</label>
        <button type="submit" disabled={busy || text.trim().length < 2} className="min-h-[56px] cursor-pointer rounded-full bg-cream-100 px-7 text-lg font-bold text-vineyard-950 transition-colors hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 disabled:opacity-60">
          {prayer ? "Send privately" : "Leave comment"}</button>
        {!prayer && <p className="text-sm text-cream-100/60">Comments appear after Jason reviews them. No links, please.</p>}
      </form>
    </section>
  );
}
