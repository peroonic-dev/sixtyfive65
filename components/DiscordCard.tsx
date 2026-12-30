"use client";
import { useEffect, useState } from "react";
import { useSite } from "./Shell";
import { STATUS, VERB, art, avatarUrl, badgeUrl, bannerUrl, emojiUrl, nameplate, tagBadge, useProfile, useServer, type Activity, type User } from "./discord";
import { DISCORD, DISCORD_ID, FALLBACK } from "@/data/site";
const time = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (n: number) => String(n).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
function useNow() { const [n, set] = useState(0); useEffect(() => { set(Date.now()); const t = setInterval(() => set(Date.now()), 1000); return () => clearInterval(t); }, []); return n; }
/** Discord-Bio: eigene Emojis als Bild, nur http(s)-Links klickbar, Rest als reiner Text. */
function Bio({ text }: { text: string }) {
  return <>{text.split("\n").map((l, i) => <span key={i} className="flex min-h-7 flex-wrap items-center gap-1.5">{l.split(/(<a?:\w+:\d+>|https?:\/\/\S+)/).map((p, k) => { const e = /^<(a?):(\w+):(\d+)>$/.exec(p); if (e) return <img key={k} src={emojiUrl(e[3], !!e[1])} alt={e[2].replace(/_/g, " ")} title={e[2].replace(/_/g, " ")} className="size-6 object-contain" />; if (/^https?:\/\//.test(p)) return <a key={k} href={p} target="_blank" rel="noreferrer" className="break-all text-gold max-sm:text-[13px] underline underline-offset-4">{p.replace(/^https?:\/\//, "")}</a>; return p ? <span key={k}>{p}</span> : null; })}</span>)}</>;
}
function Art({ a, className }: { a: Activity; className: string }) {
  const [bad, setBad] = useState(false), src = art(a); useEffect(() => setBad(false), [src]);
  return src && !bad ? <img src={src} alt="" onError={() => setBad(true)} className={`${className} shrink-0 object-cover`} /> : <span className={`${className} grid shrink-0 place-items-center bg-wine font-pixel text-3xl text-gold`} aria-hidden>{a.name[0]}</span>;
}
function Song({ a }: { a: Activity }) {
  const now = useNow(), { pause } = useSite(), [open, setOpen] = useState(false), s = a.timestamps?.start ?? 0, e = a.timestamps?.end ?? 0, len = e - s, at = Math.min(len, Math.max(0, now - s));
  return (
    <li className="slot p-4 md:p-5">
      <div className="flex gap-4"><Art a={a} className="size-24 md:size-32" />
        <div className="min-w-0 flex-1"><p className="text-sm text-frog">Listening on Spotify</p><p className="font-pixel text-3xl leading-none md:text-4xl">{a.details}</p><p className="mt-1.5 truncate text-sun/85">{a.state?.replace(/;/g, ",")}</p>
          {len > 0 && now > 0 && <div className="mt-3"><div className="h-2 overflow-hidden bg-black/50"><div className="h-full w-full origin-left bg-frog transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${at / len})` }} /></div><p className="mt-1 flex justify-between text-sm tabular-nums text-sun/80"><span>{time(at)}</span><span>{time(len)}</span></p></div>}</div></div>
      {a.sync_id && <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => { pause(); setOpen(!open); }} aria-expanded={open} className="btn !min-h-11 bg-frog !text-xl text-night">{open ? "Close player" : "Play it here"}</button><a className="btn !min-h-11 bg-wine !text-xl text-sun" href={`https://open.spotify.com/track/${a.sync_id}`} target="_blank" rel="noreferrer">Open in Spotify</a></div>}
      {open && a.sync_id && <iframe title={`Spotify: ${a.details}`} src={`https://open.spotify.com/embed/track/${a.sync_id}?theme=0`} className="mt-4 h-[152px] w-full" allow="encrypted-media; clipboard-write" loading="lazy" />}
    </li>);
}
function Game({ a }: { a: Activity }) {
  const now = useNow(), st = a.timestamps?.start;
  return <li className="slot flex items-center gap-4 p-3"><Art a={a} className="size-16" /><div className="min-w-0 flex-1"><p className="text-sm text-sun/75">{VERB[a.type] ?? "Playing"}</p><p className="truncate font-pixel text-2xl leading-none">{a.name}</p><p className="mt-1 truncate text-sm text-sun/85">{[a.details, a.state].filter(Boolean).join(", ")}</p></div>{st && now > 0 && <span className="font-pixel text-xl tabular-nums text-frog" title="Time in game">{time(now - st)}</span>}</li>;
}
export default function DiscordCard() {
  const { live } = useSite(), prof = useProfile(), srv = useServer(), p = live.presence, u = p?.discord_user ?? prof?.user ?? (FALLBACK as User), [label, color] = STATUS[p?.discord_status ?? "offline"];
  const acts = p?.activities ?? [], custom = acts.find(a => a.type === 4), song = acts.find(a => a.type === 2 && a.sync_id), rest = acts.filter(a => a !== custom && a !== song), plate = nameplate(u), tag = tagBadge(u), spotify = prof?.connected_accounts.find(c => c.type === "spotify");
  const on = p ? [["Desktop", p.active_on_discord_desktop], ["Phone", p.active_on_discord_mobile], ["Browser", p.active_on_discord_web]].filter(x => x[1]).map(x => x[0]).join(", ") : "", since = new Date(Number((BigInt(DISCORD_ID) >> 22n) + 1420070400000n)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <article className="slot self-start">
        <div className="aspect-[5/2] overflow-hidden bg-wine">{(prof || live.state !== "connecting") && <img src={prof ? bannerUrl(prof.user) : "/img/banner.webp"} alt="" className="size-full object-cover" />}</div>
        <div className="relative px-4 pb-5 md:px-6">
          <span className="relative -mt-14 block size-28"><img src={avatarUrl(u)} alt="Discord profile picture" className="size-full border-4 border-night object-cover" />{u.avatar_decoration_data && <img src={`https://cdn.discordapp.com/avatar-decoration-presets/${u.avatar_decoration_data.asset}.png?size=160`} alt="" className="absolute -inset-2 max-w-none" />}<span className="absolute -bottom-1.5 -right-1.5 size-7 border-4 border-night" style={{ background: color }} /></span>
          <div className="relative mt-4 overflow-hidden bg-black/40 px-4 py-3">
            {plate && <video key={plate} className="absolute inset-0 size-full object-cover object-right motion-reduce:hidden" src={`${plate}asset.webm`} poster={`${plate}static.png`} autoPlay muted loop playsInline aria-hidden />}
            <h3 className="relative text-5xl text-sun">{u.global_name ?? u.username}</h3>
            <p className="relative mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1"><span>@{u.username}</span>{u.primary_guild?.identity_enabled && u.primary_guild.tag && <span className="inline-flex items-center gap-1 bg-night/80 px-2 py-0.5 text-sm">{tag && <img src={tag} alt="" className="size-4" />}{u.primary_guild.tag}</span>}</p>
          </div>
          <p className="mt-4 font-pixel text-2xl leading-none" style={{ color }} aria-live="polite">{p ? label : live.state === "connecting" ? "Loading status" : "Status not available right now"}{on && <span className="text-sun/80"> on {on}</span>}</p>
          {custom && (custom.state || custom.emoji) && <p className="mt-2 flex items-start gap-2 text-lg">{custom.emoji?.id ? <img src={emojiUrl(custom.emoji.id, custom.emoji.animated)} alt={custom.emoji.name} className="mt-0.5 size-6" /> : custom.emoji?.name}{custom.state}</p>}
          {!!prof?.badges.length && <ul className="mt-4 flex flex-wrap gap-2" aria-label="Discord badges">{prof.badges.map(b => <li key={b.id} title={b.description} className="grid size-10 place-items-center bg-black/40"><img src={badgeUrl(b.icon)} alt={b.description} className="size-6" /></li>)}</ul>}
          {prof?.user_profile?.pronouns && <p className="mt-4 text-sun/85">{prof.user_profile.pronouns}</p>}
          {prof?.user.bio && <div className="mt-3 columns-2 gap-6"><Bio text={prof.user.bio} /></div>}
          <p className="mt-4 text-sm text-sun/75">On Discord since {since}</p>
          <div className="mt-4 flex flex-wrap gap-2"><a className="btn !min-h-11 bg-gold !text-xl text-night" href={`https://discord.com/users/${DISCORD_ID}`} target="_blank" rel="noreferrer">Open profile</a>{spotify && <a className="btn !min-h-11 bg-wine !text-xl text-sun" href={`https://open.spotify.com/user/${encodeURIComponent(spotify.id)}`} target="_blank" rel="noreferrer">Spotify profile</a>}</div>
        </div>
      </article>
      <div className="flex min-w-0 flex-col gap-4">
        <ul className="grid grid-cols-1 gap-4" aria-label="What he is doing right now">
          {song && <Song key={song.sync_id} a={song} />}{rest.map(a => <Game key={a.id + a.name} a={a} />)}
          {p && !song && !rest.length && <li className="slot p-6"><p className="font-pixel text-3xl">{p.discord_status === "offline" ? "Away right now" : "No game or music right now"}</p><p className="mt-1 text-sun/85">Games and songs show up here as soon as they start.</p></li>}
        </ul>
        <div className="slot flex flex-wrap items-center gap-4 p-4 md:p-5"><img src="/img/gatouhc.png" alt="" className="size-16" /><div className="min-w-0 flex-1"><p className="font-pixel text-3xl leading-none">{srv?.guild.name ?? "GatoUHC"}</p><p className="mt-1.5 text-sun/85">{srv?.profile ? <><span className="text-frog">{srv.profile.online_count} online</span>, {srv.profile.member_count} members</> : "His UHC server"}</p></div><a href={DISCORD} target="_blank" rel="noreferrer" className="btn bg-frog text-night max-sm:w-full">Join Discord</a></div>
      </div>
    </div>);
}
