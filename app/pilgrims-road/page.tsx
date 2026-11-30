import type { Metadata } from "next";
import PilgrimsRoadGame from "@/components/PilgrimsRoadGame";

export const metadata: Metadata = {
  title: "The Pilgrim's Road",
  description:
    "A small retro pilgrimage game from TruVINE: four roads, one ending. Two stand open — the road to Bethlehem (Luke 2) and the beginning by the Jordan (Mark 1) — and every quest finishes the way every road here finishes: by opening the Word itself.",
  alternates: { canonical: "/pilgrims-road" },
};

export default function PilgrimsRoadPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="text-center font-serif text-3xl text-gold-300">The Pilgrim&rsquo;s Road</h1>
      <p className="mx-auto mt-3 max-w-2xl text-center text-sage-300">
        A quiet little game about long walks. Travel the census road with Mary and Joseph and stand
        with the shepherds in the field (Luke 2) — or stand on the bank of the Jordan among the
        crowd, wait out the wilderness days at a camp fire, and walk the shore of Galilee into
        Capernaum (Mark 1). Every quest finishes the only way a quest finishes here — by opening
        the chapter and reading or hearing it whole. Walk with the arrows, the stick, or a
        controller; pray anywhere; rest at fires. Some parts of the road are walked by standing
        still.
      </p>
      <p className="mx-auto mt-4 w-fit rounded-full border border-gold-500/40 px-4 py-1 text-center text-sm text-gold-300">
        A work in progress — two roads stand open, and more of the road is being built.
      </p>
      <div className="mt-6">
        <PilgrimsRoadGame />
      </div>
    </main>
  );
}
