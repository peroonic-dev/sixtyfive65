// Alles, was sich öfter ändert, steht hier.
export const INVITE = "gatouhc";
export const DISCORD = `https://discord.gg/${INVITE}`;
export const DISCORD_ID = "1561027274638237787";
export const YOUTUBE = "https://www.youtube.com/@SixtyFive65";
export const PVPTIERS = "https://pvptiers.com";
export const SUBTIERS = "https://subtiers.net";
/** Links über die feste UUID, damit sie auch nach einer Namensänderung stimmen. */
export const namemc = (uuid: string) => `https://namemc.com/profile/${uuid}`;
export const UUID = "f887648c-96a6-4441-876e-6aa7aba4cc6a", PEROONIC = "d74b6cce-f199-48d3-a76d-d348270ec87a";
export type Mode = { id: string; name: string; tier: string; site: string; href: string };
const pvp = (m: string) => ({ site: "PvPTiers", href: `${PVPTIERS}/ranking/${m}` }), sub = (m: string) => ({ site: "SubTiers", href: `${SUBTIERS}/rankings/${m}` });
export const MODES: Mode[] = [
  { id: "diasmp", name: "Dia SMP", tier: "HT1", ...sub("dia_smp") },
  { id: "smp", name: "SMP", tier: "LT1", ...pvp("smp") },
  { id: "sword", name: "Sword", tier: "LT2", ...pvp("sword") },
  { id: "axe", name: "Axe", tier: "LT2", ...pvp("axe") },
  { id: "uhc", name: "UHC", tier: "LT2", ...pvp("uhc") },
  { id: "cart", name: "Cart", tier: "LT2", ...sub("minecart") },
  { id: "pot", name: "Pot", tier: "HT3", ...pvp("pot") },
  { id: "nethpot", name: "Neth Pot", tier: "LT3", ...pvp("neth_pot") },
];
/** PvPHQ, Stand 30.12.2026. Weitere Modi einfach in tiers ergänzen. */
export const PVPHQ = {
  href: "https://pvphq.com/player/SixtyFive65",
  tiers: [{ id: "diasmp", name: "Dia SMP", tier: "LT2" }],
  stats: [["105", "points"], ["775-150", "wins and losses"], ["83.8%", "win rate"], ["2.40", "K/D"]],
};
export type Friend = { name: string; key: string; uuid: string; slim: boolean; note?: string };
export const FRIENDS: Friend[] = [
  { name: "peroonic", key: "peroonic", uuid: "d74b6cce-f199-48d3-a76d-d348270ec87a", slim: true, note: "Made the PFP and banner" },
  { name: "Kingresor", key: "kingresor", uuid: "d724ff73-a4e9-47f9-94d4-87a17063e22f", slim: true },
  { name: "Oceanicxs", key: "oceanicxs", uuid: "968b13eb-6b6a-4930-b947-7ee7d117a79f", slim: true },
  { name: "qrypzee", key: "qrypzee", uuid: "58475543-515b-4275-ad99-a7b1ca5e46cc", slim: false, note: "UHC HT5 on PvPTiers" },
  { name: "vnomija", key: "vnomija", uuid: "5c058a43-6677-415e-be66-4fcda0a54a2b", slim: true },
  { name: "Pamplonia", key: "pamplonia", uuid: "1fae9683-5c23-4a03-bdd6-b6200d85aff0", slim: true },
  { name: "V1duck", key: "v1duck", uuid: "eda0f0b2-557f-4f1b-a10c-74f68169c188", slim: false, note: "Crystal LT5 on PvPTiers" },
  { name: "Sh0cked_one", key: "sh0cked_one", uuid: "5b9beb70-66e4-484e-a9ed-7645c61b1d0b", slim: true },
  { name: "Doughfishie", key: "doughfishie", uuid: "60f23119-39cc-4527-8b10-368a9b8ff4ca", slim: false },
  { name: "YuviX777", key: "yuvix777", uuid: "38273274-f509-427d-b63c-3768571a3082", slim: false },
  { name: "zack199110", key: "zack199110", uuid: "2813101f-7499-443f-8647-0ff645d045fd", slim: true },
  { name: "SpanishBull79", key: "spanishbull79", uuid: "6ddfe3de-878e-4f54-b971-b58c45c93903", slim: false },
];
/** Der erste Song startet beim Betreten. Spotify-Songs laufen über den offiziellen Spotify-Player. */
export type Track = { title: string; src?: string; length?: number; spotify?: string };
export const TRACKS: Track[] = [
  { title: "Siesta Freestyle", spotify: "spotify:track:6ZHKeoIOkvmYUIfxHLtE2Z" },
  { title: "Sunset 65", src: "/audio/sunset65.mp3", length: 49.231 },
  { title: "Low HP", src: "/audio/lowhp.mp3", length: 41.739 },
];
/** Wird gezeigt, bis die Live-Daten von Discord da sind. */
export const FALLBACK = { id: DISCORD_ID, username: "cadizia", global_name: "SixtyFive65", avatar: null };
export const VIDEOS = [
  { id: "RYYQGaV1gfk", title: "UHC HT2 Test", date: "2025-05-06" },
  { id: "8YclH_HpzKk", title: "LEAFERD T2 TEST", date: "2025-04-20" },
  { id: "aWbaq0HAUdM", title: "UHC Finale", date: "2023-12-21" },
  { id: "OTVwbjyJaAM", title: "UHC Montage. (1.21+ PvP)", date: "2023-01-30" },
  { id: "gHJ_OGplEEI", title: "NUMBER 1 AU", date: "2023-01-12" },
  { id: "9z2sErCvWoQ", title: "Destroying the AU axe pvp community", date: "2022-12-15" },
  { id: "u66EVoPcPik", title: "I Watch the Moon | Minecraft 1.20 PvP Montage", date: "2022-07-24" },
];
