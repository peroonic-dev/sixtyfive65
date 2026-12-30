"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Head from "@/components/Head";
import Skin, { type Move } from "@/components/Skin";
import { FRIENDS, namemc } from "@/data/site";
export default function Crew() {
  const [i, setI] = useState(0), [move, setMove] = useState<Move>("wave"), f = FRIENDS[i];
  const pick = (k: number) => { setI(k); if (innerWidth < 768) scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); setMove((["wave", "dance", "crouch", "swing"] as Move[])[k % 4]); };
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-40 pt-28 md:grid-cols-[1fr_380px] md:pt-36">
      <div>
        <h1 className="text-[clamp(4.2rem,12vw,10rem)] text-sun">My day ones</h1>
        <p className="mt-4 max-w-[46ch] text-lg text-sun/90">The people who were there from the start. Pick a head to meet them.</p>
        <ul className="mt-10 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {FRIENDS.map((p, k) => (
            <motion.li key={p.key} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: k * 0.04 }}>
              <button onClick={() => pick(k)} aria-pressed={k === i} className="friend slot flex w-full flex-col items-center gap-5 px-1 pb-4 pt-7 backdrop-blur-sm">
                <span className="bob" style={{ animationDelay: `${-k * 0.45}s` }}><Head id={p.key} size="clamp(48px,6vw,76px)" /></span>
                <span className="max-w-full truncate font-pixel text-base sm:text-2xl">{p.name}</span>
              </button>
            </motion.li>))}
        </ul>
      </div>
      <aside aria-live="polite" className="slot relative flex flex-col items-center p-5 backdrop-blur-sm max-md:order-first md:sticky md:top-28 md:h-[min(640px,74dvh)]">
        <Skin skin={`/skins/${f.key}.png`} slim={f.slim} move={move} yaw={0.3} label={`3D model of ${f.name}`} className="h-[280px] w-full md:h-auto md:min-h-0 md:flex-1" />
        <AnimatePresence mode="wait"><motion.div key={f.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="text-center">
          <h2 className="text-5xl text-gold">{f.name}</h2><p className="mt-2 min-h-6 text-sun/90">{f.note}</p>
          <a className="btn mt-3 bg-frog text-night" href={namemc(f.uuid)} target="_blank" rel="noreferrer">Open on NameMC</a>
        </motion.div></AnimatePresence>
      </aside>
    </div>
  );
}
