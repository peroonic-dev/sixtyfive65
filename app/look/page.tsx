"use client";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import Skin, { type Move } from "@/components/Skin";
import { PEROONIC, namemc } from "@/data/site";
const MOVES: [Move, string][] = [["idle", "Chill"], ["wave", "Wave"], ["dance", "Dance"], ["crouch", "Crouch spam"], ["swing", "Swing"]];
function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null), x = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 }), y = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  return <motion.div ref={r} className={className} style={{ rotateX: x, rotateY: y, transformPerspective: 1000 }} onPointerMove={e => { if (e.pointerType !== "mouse") return; const b = r.current!.getBoundingClientRect(); y.set(((e.clientX - b.x) / b.width - 0.5) * 10); x.set(((e.clientY - b.y) / b.height - 0.5) * -10); }} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>;
}
export default function Look() {
  const [move, setMove] = useState<Move>("dance");
  return (
    <div className="mx-auto max-w-6xl px-5 pb-40 pt-28 md:pt-36">
      <h1 className="text-[clamp(4.2rem,12vw,10rem)] text-sun">The look</h1>
      <p className="mt-4 max-w-[48ch] text-lg text-sun/90">Profile picture and banner made by <a className="text-gold underline underline-offset-4" href={namemc(PEROONIC)} target="_blank" rel="noreferrer">Peroonic</a>.</p>
      <Tilt className="mt-10"><img src="/img/banner.webp" width={2040} height={720} alt="Banner: SixtyFive65 sitting in the grass, looking at a square sun with 65 on it" className="w-full" /></Tilt>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Tilt><img src="/img/pfp.webp" width={1024} height={1024} alt="Profile picture: SixtyFive65 holding a golden sword at sunset" className="w-full" /></Tilt>
        <section aria-label="Skin" className="slot flex flex-col p-5 backdrop-blur-sm">
          <Skin skin="/skins/sixtyfive65.png" slim move={move} yaw={0.4} label="3D model of the SixtyFive65 skin" className="h-[340px] w-full md:h-auto md:min-h-0 md:flex-1" />
          <div className="mt-4 flex flex-wrap justify-center gap-2">{MOVES.map(([m, n]) => <button key={m} onClick={() => setMove(m)} aria-pressed={move === m} className={`btn !min-h-11 !px-3.5 !text-xl ${move === m ? "bg-gold text-night" : "bg-wine text-sun"}`}>{n}</button>)}</div>
        </section>
      </div>
      <a href={namemc(PEROONIC)} target="_blank" rel="noreferrer" aria-label="PFP x Banner made by Peroonic" className="slot mt-6 grid items-center gap-2 overflow-hidden px-6 pt-8 backdrop-blur-sm md:grid-cols-[1fr_320px] md:px-10 md:pt-0">
        <span aria-hidden className="block font-pixel leading-[.85] max-md:text-center">
          <span className="block text-4xl text-sun md:text-5xl">PFP x Banner made by</span>
          <span className="mt-3 block text-[clamp(4.6rem,12vw,9.5rem)] text-gold">{"Peroonic".split("").map((c, i) => <span key={i} className="hop" style={{ animationDelay: `${i * 0.09}s` }}>{c}</span>)}</span>
        </span>
        <Skin skin="/skins/peroonic.png" slim move="dance" yaw={-0.35} label="3D model of the Peroonic skin, dancing" className="pointer-events-none h-[300px] w-full md:h-[380px]" />
      </a>
    </div>
  );
}
