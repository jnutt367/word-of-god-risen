"use client";
import { useCallback, useEffect, useState } from "react";

type Item = { id: string; videoId: string; name: string; text: string; at: string };
const KEY = "wogr:tv-moderator";

/* Jason's private regulator door (Jan 1, 2027): comments wait here
   for his allow/remove ruling; prayer requests are private, never
   published, and leave only when he marks them prayed over. The
   regulator key is entered on Jason's own device, kept only for
   the browser session, and never shown on the page. */
export default function TvModerate() {
  const [token, setToken] = useState("");
  const [entered, setEntered] = useState("");
  const [comments, setComments] = useState<Item[] | null>(null);
  const [prayer, setPrayer] = useState<Item[] | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async (tok: string) => {
    setNote("");
    try {
      const headers = { authorization: `Bearer ${tok}` };
      const [a, b] = await Promise.all([
        fetch("/api/tv-community?queue=comments", { headers, cache: "no-store" }),
        fetch("/api/tv-community?queue=prayer", { headers, cache: "no-store" }),
      ]);
      if (a.status === 401 || b.status === 401) { setNote("That key did not open the door, Jason. Try again."); setComments(null); setPrayer(null); return false; }
      if (!a.ok || !b.ok) { setNote("The queue could not be reached just now. Try again in a moment."); return false; }
      const da = await a.json(); const db = await b.json();
      setComments(Array.isArray(da.items) ? da.items : []);
      setPrayer(Array.isArray(db.items) ? db.items : []);
      return true;
    } catch { setNote("The queue could not be reached just now. Try again in a moment."); return false; }
  }, []);

  useEffect(() => {
    try {
      const frag = new URLSearchParams(window.location.hash.slice(1)).get("key");
      if (frag) {
        sessionStorage.setItem(KEY, frag);
        window.history.replaceState(null, "", window.location.pathname);
        setToken(frag); void load(frag); return;
      }
      const saved = sessionStorage.getItem(KEY);
      if (saved) { setToken(saved); void load(saved); }
    } catch {}
  }, [load]);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    const tok = entered.trim(); if (!tok) return;
    if (await load(tok)) {
      setToken(tok); setEntered("");
      try { sessionStorage.setItem(KEY, tok); } catch {}
    }
  }

  async function act(item: Item, action: "approve" | "remove", isPrayer: boolean) {
    if (busy) return; setBusy(item.id); setNote("");
    try {
      const r = await fetch("/api/tv-community", {
        method: "PATCH",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: item.id, action, prayer: isPrayer }),
      });
      if (!r.ok) throw new Error();
      if (isPrayer) setPrayer((p) => (p ?? []).filter((x) => x.id !== item.id));
      else setComments((p) => (p ?? []).filter((x) => x.id !== item.id));
      setNote(isPrayer ? "Marked prayed over and removed, Jason." : action === "approve" ? "Allowed — it is live under the film now, Jason." : "Removed, Jason. It will not appear.");
    } catch { setNote("That did not go through — try once more, Jason."); }
    setBusy("");
  }

  function lock() {
    setToken(""); setComments(null); setPrayer(null); setNote("");
    try { sessionStorage.removeItem(KEY); } catch {}
  }

  const btn = "min-h-[52px] cursor-pointer rounded-full px-6 text-base font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 disabled:opacity-60";
  const card = (item: Item, isPrayer: boolean) => (
    <li key={item.id} className="rounded-2xl bg-black/35 p-5 ring-1 ring-cream-100/15">
      <p className="font-semibold text-gold-200">{item.name}</p>
      <p className="mt-1 text-sm text-cream-100/60">Film {item.videoId}{item.at ? ` · ${new Date(item.at).toLocaleString()}` : ""}</p>
      <p className="mt-3 whitespace-pre-wrap text-lg leading-relaxed text-cream-100/95">{item.text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!isPrayer && (
          <button type="button" disabled={busy === item.id} onClick={() => act(item, "approve", false)} className={`${btn} bg-cream-100 text-vineyard-950 hover:bg-gold-300`}>
            Allow comment
          </button>
        )}
        <button type="button" disabled={busy === item.id} onClick={() => act(item, "remove", isPrayer)} className={`${btn} bg-black/50 text-cream-100 ring-1 ring-cream-100/35 hover:bg-black/70`}>
          {isPrayer ? "Mark prayed over & remove" : "Remove"}
        </button>
      </div>
    </li>
  );

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 text-cream-100">
      <h1 className="text-3xl font-bold">Jesus TV — Jason&apos;s review door</h1>
      <p className="mt-3 text-lg leading-relaxed text-cream-100/85">
        Comments wait here for your ruling before anything appears. Prayer requests are private, never published.
      </p>
      {note && <p role="status" className="mt-4 text-base font-semibold text-gold-200">{note}</p>}
      {!token || comments === null ? (
        <form onSubmit={unlock} className="mt-8 space-y-4">
          <label className="block text-base font-semibold">
            Regulator key
            <input type="password" value={entered} onChange={(e) => setEntered(e.target.value)} autoComplete="current-password"
              className="mt-2 min-h-[56px] w-full rounded-xl bg-black/40 px-4 text-lg ring-1 ring-cream-100/25 focus:outline-none focus:ring-4 focus:ring-gold-300" />
          </label>
          <button type="submit" disabled={!entered.trim()} className={`${btn} bg-cream-100 text-vineyard-950 hover:bg-gold-300`}>Open review door</button>
        </form>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => load(token)} className={`${btn} bg-black/50 ring-1 ring-cream-100/35`}>Refresh queues</button>
            <button type="button" onClick={lock} className={`${btn} bg-black/50 ring-1 ring-cream-100/35`}>Lock door</button>
          </div>
          <h2 className="mt-10 text-2xl font-bold">Comments waiting ({comments.length})</h2>
          {comments.length === 0
            ? <p className="mt-3 text-cream-100/75">Nothing waiting, Jason. The room is quiet.</p>
            : <ul className="mt-4 space-y-4">{comments.map((c) => card(c, false))}</ul>}
          <h2 className="mt-12 text-2xl font-bold">Private prayer requests ({prayer?.length ?? 0})</h2>
          <p className="mt-2 text-cream-100/75">For your eyes and your prayers, Jason. These never appear on Jesus TV.</p>
          {!prayer || prayer.length === 0
            ? <p className="mt-3 text-cream-100/75">No prayer requests waiting.</p>
            : <ul className="mt-4 space-y-4">{prayer.map((c) => card(c, true))}</ul>}
        </>
      )}
    </main>
  );
}
