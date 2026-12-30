"use client";
import { motion } from "framer-motion";
import { MODES, PVPHQ, PVPTIERS, UUID, namemc } from "@/data/site";
const size: Record<string, string> = { "1": "size-24 md:size-36", "2": "size-16 md:size-24", "3": "size-14 md:size-20" };
export default function Tiers() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-40 pt-28 md:pt-36">
      <h1 className="text-[clamp(4.2rem,12vw,10rem)] text-sun">Tiers</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-sun/90">Tested in eight modes. HT means high tier, LT means low tier, and tier 1 is the best there is. Click a mode to open its ranking.</p>
      <div className="mt-12 space-y-10 md:space-y-14">
        {["1", "2", "3"].map(t => (
          <section key={t} aria-labelledby={`t${t}`} className="grid gap-4 md:grid-cols-[210px_1fr] md:items-center">
            <h2 id={`t${t}`} className={`font-bold ${t === "1" ? "text-6xl text-gold md:text-7xl" : t === "2" ? "text-5xl text-ember" : "text-4xl text-sun/80"}`}>Tier {t}</h2>
            <ul className={`grid grid-cols-2 gap-2 ${t === "2" ? "md:grid-cols-4" : ""}`}>
              {MODES.filter(m => m.tier[2] === t).map((m, i) => (
                <motion.li key={m.id} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ type: "spring", stiffness: 300, damping: 20, delay: i * 0.07 }}>
                  <a href={m.href} target="_blank" rel="noreferrer" className="tslot slot flex h-full flex-col items-center gap-3 px-3 py-6 text-center backdrop-blur-sm">
                    <img src={`/icons/${m.id}.png`} alt="" className={`${size[t]} object-contain`} />
                    <span><b className="block font-pixel text-5xl leading-none text-gold">{m.tier}</b><span className="mt-1 block font-pixel text-2xl">{m.name}</span><span className="mt-1 block text-sm text-sun/75">{m.site === "SubTiers" ? "See the SubTiers list" : `on ${m.site}`}</span></span>
                  </a>
                </motion.li>))}
            </ul>
          </section>))}
      </div>
      <section aria-labelledby="hq" className="slot mt-16 p-6 backdrop-blur-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4"><h2 id="hq" className="text-6xl text-ember">PvPHQ</h2><a className="btn bg-ember text-night" href={PVPHQ.href} target="_blank" rel="noreferrer">Open PvPHQ profile</a></div>
        <div className="mt-6 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
          <ul className="flex flex-wrap gap-6">{PVPHQ.tiers.map(m => <li key={m.id} className="flex items-center gap-4"><img src={`/icons/${m.id}.png`} alt="" className="size-20 object-contain" /><span><b className="block font-pixel text-5xl leading-none text-gold">{m.tier}</b><span className="font-pixel text-2xl">{m.name}</span></span></li>)}</ul>
          <dl className="grid grid-cols-2 gap-5 lg:grid-cols-4">{PVPHQ.stats.map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sun/80">{l}</dt><dd className="font-pixel text-4xl leading-none text-sun">{n}</dd></div>)}</dl>
        </div>
      </section>
      <div className="slot mt-6 grid gap-6 p-6 backdrop-blur-sm md:grid-cols-[1fr_1fr_auto] md:items-center md:p-8">
        <p className="font-pixel text-2xl"><b className="mr-3 text-6xl text-gold">33</b>in tiers</p>
        <p className="font-pixel text-2xl"><b className="mr-3 text-6xl text-gold">54</b>in speedrunning</p>
        <div className="flex flex-wrap gap-3"><a className="btn bg-gold text-night" href={PVPTIERS} target="_blank" rel="noreferrer">PvPTiers</a><a className="btn bg-wine text-sun" href={namemc(UUID)} target="_blank" rel="noreferrer">NameMC</a></div>
      </div>
    </div>
  );
}
