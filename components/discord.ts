"use client";
import { useEffect, useState } from "react";
import { DISCORD_ID, INVITE } from "@/data/site";
export type Activity = { id: string; name: string; type: number; state?: string; details?: string; application_id?: string; sync_id?: string; emoji?: { id?: string; name: string; animated?: boolean }; timestamps?: { start?: number; end?: number }; assets?: { large_image?: string; large_text?: string; small_image?: string; small_text?: string } };
export type Status = "online" | "idle" | "dnd" | "offline";
export type User = { id: string; username: string; global_name: string | null; avatar: string | null; primary_guild?: { tag: string | null; badge: string | null; identity_guild_id: string | null; identity_enabled: boolean | null } | null; collectibles?: { nameplate?: { asset: string } | null } | null; avatar_decoration_data?: { asset: string } | null };
export type Presence = { discord_user: User; discord_status: Status; activities: Activity[]; active_on_discord_desktop: boolean; active_on_discord_mobile: boolean; active_on_discord_web: boolean };
export type Profile = { user: User & { banner: string | null; bio: string }; user_profile?: { pronouns?: string }; connected_accounts: { type: string; id: string; name: string }[]; badges: { id: string; description: string; icon: string }[] };
export type Live = { presence: Presence | null; state: "connecting" | "live" | "down" };
const CDN = "https://cdn.discordapp.com";
export const STATUS: Record<Status, [string, string]> = { online: ["Online", "#8fd14f"], idle: ["Idle", "#ffcf6b"], dnd: ["Do not disturb", "#ff6250"], offline: ["Offline", "#a596ab"] };
export const VERB = ["Playing", "Streaming", "Listening to", "Watching", "", "Competing in"];
const ext = (h: string) => (h.startsWith("a_") ? "gif" : "webp");
export const avatarUrl = (u: User) => (u.avatar ? `${CDN}/avatars/${u.id}/${u.avatar}.${ext(u.avatar)}?size=256` : "/img/pfp.webp");
export const bannerUrl = (u: Profile["user"]) => (u.banner ? `${CDN}/banners/${u.id}/${u.banner}.${ext(u.banner)}?size=1024` : "/img/banner.webp");
export const emojiUrl = (id: string, animated?: boolean) => `${CDN}/emojis/${id}.${animated ? "gif" : "webp"}?size=64`;
export const tagBadge = (u: User) => { const g = u.primary_guild; return g?.identity_enabled && g.badge ? `${CDN}/clan-badges/${g.identity_guild_id}/${g.badge}.png?size=32` : null; };
export const nameplate = (u: User) => { const a = u.collectibles?.nameplate?.asset; return a ? `${CDN}/assets/collectibles/${a}` : null; };
export const badgeUrl = (i: string) => `${CDN}/badge-icons/${i}.png`;
export function art(a: Activity) {
  const i = a.assets?.large_image ?? a.assets?.small_image;
  if (i?.startsWith("spotify:")) return `https://i.scdn.co/image/${i.slice(8)}`;
  if (i?.startsWith("mp:")) return `https://media.discordapp.net/${i.slice(3)}`;
  if (i && a.application_id) return `${CDN}/app-assets/${a.application_id}/${i}.png?size=160`;
  return a.application_id ? `https://dcdn.dstn.to/app-icons/${a.application_id}?size=160` : null;
}
/** Live-Status über den Lanyard-WebSocket, verbindet sich bei Abbruch von selbst neu. */
export function useLanyard(): Live {
  const [live, set] = useState<Live>({ presence: null, state: "connecting" });
  useEffect(() => {
    let ws: WebSocket | undefined, beat = 0, retry = 0, tries = 0, dead = false;
    const open = () => {
      ws = new WebSocket("wss://api.lanyard.rest/socket");
      ws.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.op === 1) { ws!.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } })); clearInterval(beat); beat = window.setInterval(() => ws?.readyState === 1 && ws.send('{"op":3}'), m.d.heartbeat_interval); }
        if (m.op === 0 && m.d?.discord_user) { tries = 0; set({ presence: m.d, state: "live" }); }
      };
      ws.onclose = () => { clearInterval(beat); if (dead) return; set(l => ({ ...l, state: "down" })); retry = window.setTimeout(open, Math.min(30000, 1000 * 2 ** tries++)); };
    };
    open(); return () => { dead = true; clearInterval(beat); clearTimeout(retry); ws?.close(); };
  }, []);
  return live;
}
export function useJson<T>(url: string, every = 0) {
  const [d, set] = useState<T | null>(null);
  useEffect(() => { let on = true; const get = () => fetch(url).then(r => (r.ok ? r.json() : null)).then(j => { if (on && j) set(j); }).catch(() => {}); get(); const t = every ? setInterval(get, every) : undefined; return () => { on = false; clearInterval(t); }; }, [url, every]);
  return d;
}
export const useProfile = () => useJson<Profile>(`https://dcdn.dstn.to/profile/${DISCORD_ID}`);
export const useServer = () => useJson<{ profile?: { name: string; member_count: number; online_count: number }; guild: { name: string } }>(`https://discord.com/api/v10/invites/${INVITE}?with_counts=true`, 120000);
