// Echter Spielerkopf als CSS-Würfel, mit zweiter Skin-Ebene (Haare, Hut)
const F: [number, number, string][] = [[8, 8, ""], [24, 8, "rotateY(180deg)"], [0, 8, "rotateY(-90deg)"], [16, 8, "rotateY(90deg)"], [8, 0, "rotateX(90deg)"]];
export default function Head({ id, size }: { id: string; size: string }) {
  const face = (o: number, k: number) => F.map(([x, y, r], i) => <b key={`${o}${i}`} className={o ? "o" : ""} style={{ backgroundPosition: `calc(var(--u)*-${x + o}) calc(var(--u)*-${y})`, transform: `${r} translateZ(calc(var(--size)*${k / 2})) scale(${k})` }} />);
  return <span className="block" style={{ perspective: "700px" }} aria-hidden><span className="cube block" style={{ ["--size" as string]: size, ["--skin" as string]: `url(/skins/${id}.png)` }}>{face(0, 1)}{face(32, 1.12)}</span></span>;
}
