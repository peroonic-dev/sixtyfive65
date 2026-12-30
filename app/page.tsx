"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Skin, { type Move } from "@/components/Skin";
import { useSite } from "@/components/Shell";
import DiscordCard from "@/components/DiscordCard";
import { STATUS, VERB } from "@/components/discord";
import { DISCORD, MODES, UUID, YOUTUBE, namemc } from "@/data/site";
const ease = [0.16, 1, 0.3, 1] as const, EMOTES: Move[] = ["wave", "dance", "crouch", "swing"];
export default function Home() {
  const { entered, live } = useSite(), p = live.presence, act = p?.activities.find(a => a.type === 2) ?? p?.activities.find(a => a.type !== 4), [move, setMove] = useState<Move>("idle"), [n, setN] = useState(0);
  useEffect(() => { if (!entered) return; const a = setTimeout(() => setMove("wave"), 900), b = setTimeout(() => setMove("idle"), 3600); return () => { clearTimeout(a); clearTimeout(b); }; }, [entered]);
  const show = entered ? "on" : "off", up = (d: number) => ({ variants: { off: { opacity: 0, y: 40 }, on: { opacity: 1, y: 0 } }, initial: "off", animate: show, transition: { duration: 0.8, delay: d, ease } });
  return (<>
    <div className="relative min-h-dvh overflow-hidden max-md:min-h-[max(100dvh,800px)]">
      <motion.div {...up(0.5)} className="absolute bottom-[4dvh] left-1/2 w-[80vw] -translate-x-1/2 max-md:bottom-[112px] max-md:top-[494px] md:left-auto md:right-[25%] md:h-[74dvh] md:w-[36vw] md:translate-x-0">
        <Skin skin="/skins/sixtyfive65.png" slim move={move} yaw={-0.35} label="3D model of the SixtyFive65 skin" className="size-full" />
      </motion.div>
      <div className="pointer-events-none relative flex min-h-dvh flex-col px-5 pt-[222px] md:max-w-[58vw] md:justify-center md:px-[6vw] md:pb-28 md:pt-24">
        <motion.h1 {...up(0.25)} className="text-[clamp(4.6rem,13vw,13rem)] text-sun [text-shadow:0_.05em_0_#4a1230] max-md:text-center">Sixty<br className="max-md:hidden" />Five65</motion.h1>
        <motion.p {...up(0.4)} className="mt-3 text-lg text-sun max-md:text-center md:mt-6 md:max-w-[26ch] md:text-2xl">Just a guy who loves to hear music. Top&nbsp;33 in tiers, top&nbsp;54 in speedrunning.</motion.p>
        <motion.div {...up(0.55)} className="pointer-events-auto mt-5 flex flex-wrap gap-3 max-md:justify-center md:mt-8">
          <a href={DISCORD} target="_blank" rel="noreferrer" className="btn bg-frog text-night"><img src="/img/gatouhc.png" alt="" className="size-7" />Join Discord</a>
          <button onClick={() => { const e = EMOTES[n % 4]; setN(n + 1); setMove(e); setTimeout(() => setMove("idle"), 4200); }} className="btn bg-wine text-sun">Emote</button>
        </motion.div>
        <motion.div {...up(0.65)} className="pointer-events-auto mt-3 flex flex-wrap items-center gap-3 max-md:justify-center">
          <a href="#live" className="slot flex min-h-12 max-w-full items-center gap-3 px-4 backdrop-blur-md md:max-w-[340px]"><span className="size-3.5 shrink-0" style={{ background: STATUS[p?.discord_status ?? "offline"][1] }} /><span className="truncate">{p ? act ? `${VERB[act.type] ?? ""} ${act.type === 2 ? act.details : act.name}` : STATUS[p.discord_status][0] : "Discord status"}</span></a>
          <a href={YOUTUBE} target="_blank" rel="noreferrer" className="slot flex min-h-12 items-center px-4 font-pixel text-xl backdrop-blur-md max-md:hidden">YouTube</a>
          <a href={namemc(UUID)} target="_blank" rel="noreferrer" className="slot flex min-h-12 items-center px-4 font-pixel text-xl backdrop-blur-md max-md:hidden">NameMC</a>
        </motion.div>
      </div>
      <motion.ul initial="off" animate={show} variants={{ on: { transition: { staggerChildren: 0.07, delayChildren: 0.9 } } }} aria-label="Tiers" className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-1.5 max-md:hidden md:right-8 md:top-auto md:bottom-6 md:translate-y-0">
        {MODES.map(m => <motion.li key={m.id} variants={{ off: { opacity: 0, x: 70 }, on: { opacity: 1, x: 0 } }} transition={{ type: "spring", stiffness: 260, damping: 22 }}>
          <Link href="/tiers/" className="rail slot relative flex h-[min(56px,6.4dvh)] items-center gap-2.5 px-3 backdrop-blur-md"><span className="railname slot absolute right-full mr-2 translate-x-2 whitespace-nowrap px-3 py-1 font-pixel text-xl opacity-0 transition duration-200">{m.name}</span><img src={`/icons/${m.id}.png`} alt="" className="h-[70%] w-9 object-contain" /><span className="sr-only">{m.name}</span><span className="w-9 font-pixel text-2xl leading-none text-gold">{m.tier}</span></Link></motion.li>)}
      </motion.ul>
    </div>
    <section id="live" aria-labelledby="live-h" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 pb-44 pt-10 md:pt-20">
      <h2 id="live-h" className="mb-8 text-[clamp(3.4rem,9vw,7rem)] text-sun">Live right now</h2>
      <DiscordCard />
    </section>
  </>);
}
