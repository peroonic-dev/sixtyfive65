"use client";
import { useEffect, useRef, useState } from "react";
const HOST = "https://www.youtube-nocookie.com";
const PLAY = "M2 0h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2z", PAUSE = "M1 1h2v6H1zM5 1h2v6H5z", SPK = "M0 3h2V2h1V1h1v6H3V6H2V5H0z";
const Icon = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden><path d={d} /></svg>;
/** YouTube-Video mit eigener Steuerung. Der Player lädt erst beim Klick auf Play. */
export default function Video({ id, title, active, onStart, eager }: { id: string; title: string; active: boolean; onStart: () => void; eager: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null), [playing, setPlaying] = useState(false), [vol, setVol] = useState(50), [muted, setMuted] = useState(false), ready = useRef(false), want = useRef({ vol, muted });
  want.current = { vol, muted };
  const send = (func: string, ...args: unknown[]) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), HOST);
  useEffect(() => {
    if (!active) { setPlaying(false); ready.current = false; return; }
    const hello = setInterval(() => { if (!ready.current) frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id }), HOST); }, 300);
    const on = (e: MessageEvent) => {
      if (e.origin !== HOST || e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (!ready.current) { ready.current = true; send("setVolume", want.current.vol); send(want.current.muted ? "mute" : "unMute"); }
      const s = m.event === "onStateChange" ? m.info : m.info?.playerState; if (typeof s === "number") setPlaying(s === 1 || s === 3);
    };
    addEventListener("message", on); return () => { clearInterval(hello); removeEventListener("message", on); };
  }, [active, id]);
  const toggle = () => { if (!active) return onStart(); send(playing ? "pauseVideo" : "playVideo"); setPlaying(!playing); };
  const volume = (v: number) => { setVol(v); setMuted(v === 0); send("setVolume", v); send(v === 0 ? "mute" : "unMute"); };
  const mute = () => { if (muted && vol === 0) return volume(50); setMuted(!muted); send(muted ? "unMute" : "mute"); };
  return (<>
    <div className="relative aspect-video overflow-hidden bg-black">
      {active ? <iframe ref={frame} title={title} src={`${HOST}/embed/${id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`} className="absolute inset-0 size-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        : <button onClick={onStart} aria-label={`Play ${title}`} className="vid absolute inset-0 size-full"><img src={`/yt/${id}.webp`} alt="" loading={eager ? "eager" : "lazy"} className="size-full object-cover" /></button>}
    </div>
    <div className="flex flex-wrap items-center gap-2 px-3 pt-3" role="group" aria-label={`Controls for ${title}`}>
      <button onClick={toggle} className="btn !min-h-11 min-w-[7.2rem] bg-gold !px-3 !text-xl text-night"><Icon d={playing ? PAUSE : PLAY} />{playing ? "Pause" : "Play"}</button>
      <button onClick={mute} aria-pressed={muted} aria-label={muted ? "Unmute" : "Mute"} className={`grid size-11 place-items-center ${muted ? "text-sun/50" : "text-sun"}`}><Icon d={muted ? `${SPK}M5 2h1v1H5zM7 2h1v1H7zM6 3h1v2H6zM5 5h1v1H5zM7 5h1v1H7z` : `${SPK}M5 3h1v2H5zM7 2h1v4H7z`} /></button>
      <input type="range" min={0} max={100} value={muted ? 0 : vol} onChange={e => volume(+e.target.value)} aria-label="Video volume" className="h-11 w-24 min-w-0 flex-1 sm:max-w-40" />
      <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer" aria-label={`Watch ${title} on YouTube`} className="btn ml-auto !min-h-11 bg-ember !px-3 !text-xl text-night max-sm:w-full">Watch on YouTube</a>
    </div></>);
}
