"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Video from "@/components/Video";
import { useSite } from "@/components/Shell";
import { VIDEOS, YOUTUBE } from "@/data/site";
const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
export default function Videos() {
  const { pause } = useSite(), [on, setOn] = useState("");
  return (
    <div className="mx-auto max-w-6xl px-5 pb-40 pt-28 md:pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6"><div><h1 className="text-[clamp(4.2rem,12vw,10rem)] text-sun">Videos</h1><p className="mt-4 max-w-[46ch] text-lg text-sun/90">Tier tests, UHC finals and montages from the SixtyFive65 channel.</p></div>
        <a href={`${YOUTUBE}?sub_confirmation=1`} target="_blank" rel="noreferrer" className="btn bg-ember text-night">Subscribe on YouTube</a></div>
      <ul className="mt-10 grid gap-3 md:grid-cols-6">
        {VIDEOS.map((v, i) => (
          <motion.li key={v.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className={`slot ${i === 0 ? "md:col-span-6" : "md:col-span-3"}`}>
            <Video id={v.id} title={v.title} active={on === v.id} onStart={() => { pause(); setOn(v.id); }} eager={i === 0} />
            <div className="flex items-baseline justify-between gap-4 p-4"><h2 className={`${i ? "text-2xl" : "text-4xl"} text-sun`}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">{v.title}</a></h2><span className="shrink-0 text-sm text-sun/80">{day(v.date)}</span></div>
          </motion.li>))}
      </ul>
    </div>);
}
