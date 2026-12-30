"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { STATUS, avatarUrl, useLanyard, type Live } from "./discord";
import { DISCORD, TRACKS } from "@/data/site";
const Ctx = createContext<{ entered: boolean; live: Live; pause: () => void }>({ entered: false, live: { presence: null, state: "connecting" }, pause: () => {} });
export const useSite = () => useContext(Ctx);
/** Lautstärke des Basses, 0 bis 1. Wird vom 3D-Skin gelesen. */
export const beat = { level: 0, playing: false };
const NAV = [["/", "Home"], ["/tiers/", "Tiers"], ["/crew/", "Crew"], ["/videos/", "Videos"], ["/look/", "Look"]];

type Spot = { play: () => void; resume: () => void; pause: () => void; seek: (s: number) => void; destroy: () => void; addListener: (e: string, f: (x: { data: { isPaused: boolean; position: number; duration: number } }) => void) => void };
type SpotApi = { createController: (el: HTMLElement, o: { uri: string; width: string; height: number; theme: string }, cb: (c: Spot) => void) => void };
const SPOT = TRACKS.findIndex(t => t.spotify);

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), home = path === "/";
  const [entered, setEntered] = useState(false), [playing, setPlaying] = useState(false), [track, setTrack] = useState(0), [vol, setVol] = useState(0.55);
  const a = useRef<{ ctx: AudioContext; gain: GainNode; an: AnalyserNode; src?: AudioBufferSourceNode; buf: Record<number, AudioBuffer>; run: number } | null>(null);
  const bars = useRef<HTMLDivElement>(null), sun = useRef<HTMLDivElement>(null);

  const spot = useRef<Spot | null>(null), spotReady = useRef(false), spotWant = useRef(false), spotBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = spotBox.current; if (SPOT < 0 || !box) return;
    let dead = false, again = 0; const w = window as unknown as { onSpotifyIframeApiReady?: (x: SpotApi) => void }, el = document.createElement("div"), js = document.createElement("script"); box.append(el);
    w.onSpotifyIframeApiReady = api => { if (dead) return; api.createController(el, { uri: TRACKS[SPOT].spotify!, width: "100%", height: 80, theme: "0" }, c => {
      if (dead) return c.destroy(); spot.current = c;
      c.addListener("ready", () => { spotReady.current = true; if (spotWant.current) c.play(); });
      c.addListener("playback_update", ({ data: d }) => {
        if (spotWant.current && d.duration > 0 && d.position >= d.duration - 60) { // Ende erreicht: von vorn
          if (Date.now() - again > 4000) { again = Date.now(); setTimeout(() => { if (spotWant.current) { c.seek(0); c.play(); } }, 500); }
        } else if (!d.isPaused) { a.current?.ctx.suspend(); if (a.current) a.current.run++; setTrack(SPOT); setPlaying(true); spotWant.current = true; }
        else if (d.position > 0 && Date.now() - again > 4000) { spotWant.current = false; setTrack(t => { if (t === SPOT) setPlaying(false); return t; }); }
      });
    }); };
    js.src = "https://open.spotify.com/embed/iframe-api/v1"; js.async = true; document.body.append(js);
    return () => { dead = true; js.remove(); spot.current?.destroy(); spot.current = null; spotReady.current = false; box.replaceChildren(); };
  }, []);

  const play = useCallback(async (i: number) => {
    if (TRACKS[i].spotify) { if (a.current) { a.current.run++; a.current.src?.stop(); a.current.src = undefined; a.current.ctx.suspend(); } spotWant.current = true; setTrack(i); setPlaying(false); if (spotReady.current) spot.current?.play(); return; }
    spotWant.current = false; spot.current?.pause();
    if (!a.current) {
      const ctx = new AudioContext(), gain = ctx.createGain(), an = ctx.createAnalyser();
      an.fftSize = 256; an.smoothingTimeConstant = 0.78; an.connect(gain).connect(ctx.destination); a.current = { ctx, gain, an, buf: {}, run: 0 };
    }
    const s = a.current, run = ++s.run; s.gain.gain.value = vol; setTrack(i); setPlaying(true); await s.ctx.resume();
    try { s.buf[i] ??= await s.ctx.decodeAudioData(await (await fetch(TRACKS[i].src!)).arrayBuffer()); } catch { if (run === s.run) setPlaying(false); return; }
    if (run !== s.run) return;
    s.src?.stop(); const n = s.ctx.createBufferSource(); n.buffer = s.buf[i]; n.loop = true; n.loopStart = 0.2; n.loopEnd = 0.2 + TRACKS[i].length!; n.connect(s.an); n.start(0, 0.03); s.src = n;
  }, [vol]);
  const toggle = () => { const s = a.current; if (!s?.src) return void play(track); if (playing) { s.ctx.suspend(); setPlaying(false); } else { s.ctx.resume(); setPlaying(true); } };
  const pause = useCallback(() => { const s = a.current; if (s) { s.run++; s.ctx.suspend(); } spotWant.current = false; spot.current?.pause(); setPlaying(false); }, []), live = useLanyard(), p = live.presence;
  useEffect(() => { if (a.current) a.current.gain.gain.value = vol; }, [vol]);
  useEffect(() => { beat.playing = playing; }, [playing]);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, data = new Uint8Array(128); let f = 0, slow = 0, tx = 0, ty = 0, x = 0, y = 0;
    const root = document.documentElement;
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth - 0.5) * -2; ty = (e.clientY / innerHeight - 0.5) * -2; };
    const loop = () => {
      f = requestAnimationFrame(loop); const s = a.current; let low = 0;
      if (s && beat.playing) { s.an.getByteFrequencyData(data); low = (data[0] + data[1]) / 510; }
      // Aus dem Spotify-Player kommt kein Tonsignal, darum atmet die Sonne dort ruhig.
      const soft = beat.playing && (!s?.src || s.ctx.state !== "running");
      slow += (low - slow) * 0.04; const hit = Math.max(0, Math.min(1, soft ? 0.25 + 0.25 * Math.sin(performance.now() / 420) : (low - slow) * 5)); beat.level += (hit - beat.level) * (hit > beat.level ? 0.6 : 0.12);
      if (bars.current) Array.from(bars.current.children).forEach((c, i) => { (c as HTMLElement).style.transform = `scaleY(${beat.playing ? Math.max(0.12, data[2 + i * 4] / 255) : 0.12})`; });
      if (still) return;
      if (sun.current) sun.current.style.setProperty("--beat", beat.level.toFixed(3));
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) { x += (tx - x) * 0.06; y += (ty - y) * 0.06; root.style.setProperty("--mx", x.toFixed(3)); root.style.setProperty("--my", y.toFixed(3)); }
    };
    addEventListener("pointermove", move, { passive: true }); loop(); return () => { cancelAnimationFrame(f); removeEventListener("pointermove", move); };
  }, []);

  return (
    <MotionConfig reducedMotion="user"><Ctx.Provider value={{ entered, live, pause }}>
      <div className="sky scene" aria-hidden>
        <div className="nightfall" style={{ opacity: !entered ? 0.92 : home ? 0 : 0.62 }} />
        <div className="clouds"><img src="/img/clouds.webp" alt="" /><img src="/img/clouds.webp" alt="" /></div>
        <div ref={sun} className="sun right-[15%] top-[13%] [--s:clamp(120px,17vw,270px)] [--sx:26%] max-md:[--sx:105%] max-md:right-[calc(50%-60px)] max-md:top-[84px]" style={{ transform: entered ? (home ? "none" : "translate3d(var(--sx),-18%,0) scale(.62)") : "translate3d(0,78dvh,0)" }}><i /><img src="/img/sun65.png" alt="" /></div>
        <img className="strip" style={{ ["--d" as string]: 8 }} src="/img/hills.webp" alt="" />
        <img className="strip" style={{ ["--d" as string]: 20 }} src="/img/ground.webp" alt="" />
        <Embers />
        <div className="absolute inset-0 bg-night transition-opacity duration-700" style={{ opacity: entered && !home ? 0.5 : 0 }} />
      </div>

      <div inert={!entered} className={`relative z-10 transition-opacity duration-700 ${entered ? "opacity-100" : "opacity-0"}`}>
        <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-5">
          <Link href="/" className="hidden size-11 items-center md:flex" aria-label="SixtyFive65, home"><span className="relative"><img src={p ? avatarUrl(p.discord_user) : "/img/pfp.webp"} alt="" className="size-11 object-cover" />{p && <span className="absolute -bottom-1 -right-1 size-4 border-[3px] border-night" title={STATUS[p.discord_status][0]} style={{ background: STATUS[p.discord_status][1] }} />}</span></Link>
          <nav aria-label="Main" className="slot flex font-pixel text-base backdrop-blur-md sm:text-2xl">
            {NAV.map(([h, n]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined} className={`relative flex h-11 items-center px-2 sm:px-4 ${path === h ? "text-night" : "text-sun"}`}>{path === h && <motion.span layoutId="nav" className="absolute inset-0 bg-gold" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}<span className="relative whitespace-nowrap">{n}</span></Link>)}
          </nav>
          <a href={DISCORD} target="_blank" rel="noreferrer" className="btn hidden !min-h-11 bg-frog !px-4 !text-xl text-night md:inline-flex">Join Discord</a>
          <a href={DISCORD} target="_blank" rel="noreferrer" aria-label="Join the Discord" className="slot grid size-11 place-items-center md:hidden"><img src="/img/gatouhc.png" alt="" className="size-8" /></a>
        </header>
        <main>{children}</main>
        <section aria-label="Music player" className="slot fixed bottom-3 left-3 z-30 flex items-center gap-3 p-2 backdrop-blur-md md:bottom-6 md:left-8">
          <div ref={spotBox} className={`h-20 w-[min(300px,calc(100vw-100px))] overflow-hidden ${TRACKS[track].spotify ? "" : "hidden"}`} />
          {!TRACKS[track].spotify && <><button onClick={toggle} aria-label={playing ? "Pause music" : "Play music"} className="btn !min-h-12 w-12 bg-gold !p-0 text-night"><svg width="20" height="20" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges">{playing ? <path d="M1 1h2v6H1zM5 1h2v6H5z" /> : <path d="M2 0h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2z" />}</svg></button>
          <div className="min-w-0"><p className="font-pixel text-xl leading-none text-sun">{TRACKS[track].title}</p><div ref={bars} className="mt-1 flex h-5 items-end gap-[3px]" aria-hidden>{Array.from({ length: 14 }, (_, i) => <span key={i} className="h-full w-[4px] origin-bottom bg-frog" style={{ transform: "scaleY(.12)" }} />)}</div></div></>}
          <button onClick={() => play((track + 1) % TRACKS.length)} aria-label="Next track" className="grid size-11 place-items-center text-sun"><svg width="20" height="20" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges"><path d="M1 0h1v1h1v1h1v1h1V0h2v8H5V5H4v1H3v1H2v1H1z" /></svg></button>
          {!TRACKS[track].spotify && <input type="range" min={0} max={1} step={0.01} value={vol} onChange={e => setVol(+e.target.value)} aria-label="Volume" className="hidden w-24 md:block" />}
        </section>
      </div>

      <AnimatePresence>{!entered && (
        <motion.button key="gate" autoFocus onClick={() => { setEntered(true); play(0); }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-6 !outline-none">
          <img src="/img/pfp.webp" alt="" className="bob size-28" />
          <span className="font-pixel text-[clamp(4rem,14vw,10rem)] leading-none text-sun">SixtyFive65</span>
          <span className="blink font-pixel text-4xl text-gold">Click to enter</span>
          <span className="text-sm text-sun/80">Music starts when you enter</span>
        </motion.button>)}
      </AnimatePresence>
    </Ctx.Provider></MotionConfig>
  );
}

function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const P = Array.from({ length: innerWidth < 700 ? 24 : 54 }, () => ({ x: Math.random(), y: Math.random(), s: 2 + Math.floor(Math.random() * 3) * 1.5, v: 0.02 + Math.random() * 0.05, o: Math.random() * 6 })); let f = 0, last = performance.now();
    const size = () => { c.width = innerWidth; c.height = innerHeight; }; size(); addEventListener("resize", size);
    const loop = (t: number) => { f = requestAnimationFrame(loop); const d = Math.min(0.05, (t - last) / 1000); last = t; g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#ffd98a";
      for (const p of P) { p.y -= p.v * d * (1 + beat.level * 5); if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } g.globalAlpha = 0.35 + 0.45 * Math.sin(t / 700 + p.o) ** 2; g.fillRect((p.x + Math.sin(t / 2400 + p.o) * 0.012) * c.width, p.y * c.height, p.s, p.s); } };
    f = requestAnimationFrame(loop); return () => { cancelAnimationFrame(f); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}
