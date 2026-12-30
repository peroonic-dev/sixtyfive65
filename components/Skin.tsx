"use client";
import { useEffect, useRef } from "react";
import { beat } from "./Shell";
export type Move = "idle" | "wave" | "dance" | "crouch" | "swing";
/** Drehbarer 3D-Skin. Leere Pixel bleiben leer, der Kopf folgt dem Mauszeiger und nickt im Takt. */
export default function Skin({ skin, slim, move = "idle", className = "", label, zoom = 0.86, yaw = 0 }: { skin: string; slim: boolean; move?: Move; className?: string; label: string; zoom?: number; yaw?: number }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), mv = useRef(move); mv.current = move;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const viewer = useRef<any>(null), want = useRef({ skin, slim }); want.current = { skin, slim };
  const load = async () => {
    const v = viewer.current; if (!v) return;
    await v.loadSkin(want.current.skin, { model: want.current.slim ? "slim" : "default" });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    v.playerObject.skin.traverse((o: any) => { if (o.material) { o.material.alphaTest = 0.5; o.material.side = 2; o.material.needsUpdate = true; } });
  };
  useEffect(() => {
    let dead = false, ro: ResizeObserver, io: IntersectionObserver; const look = { x: 0, y: 0 }, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = (e: PointerEvent) => { const r = box.current?.getBoundingClientRect(); if (r) { look.x = Math.max(-1, Math.min(1, (e.clientX - r.x - r.width / 2) / (innerWidth / 2))); look.y = Math.max(-1, Math.min(1, (e.clientY - r.y - r.height * 0.2) / (innerHeight / 2))); } };
    import("skinview3d").then(S => {
      if (dead || !canvas.current || !box.current) return;
      const v = new S.SkinViewer({ canvas: canvas.current, width: box.current.clientWidth, height: box.current.clientHeight, zoom, fov: 32, pixelRatio: Math.min(2, devicePixelRatio) }); viewer.current = v;
      v.controls.enableZoom = false; v.controls.enablePan = false; v.playerWrapper.rotation.y = yaw; v.globalLight.intensity = 3; v.globalLight.color.set("#ffd9c0"); v.cameraLight.intensity = 1.2;
      const s = v.playerObject.skin; let k = 0;
      v.animation = new S.FunctionAnimation((_p, t) => {
        const m = mv.current, sw = Math.sin(t * 2), b = beat.level, q = (t * 78 / 60) * Math.PI, ease = 0.18; k++;
        const to = (o: { x: number; y: number; z: number }, x: number, y: number, z: number) => { o.x += (x - o.x) * ease; o.y += (y - o.y) * ease; o.z += (z - o.z) * ease; };
        const cr = m === "crouch" && Math.sin(t * 14) > 0;
        to(s.head.rotation, look.y * 0.45 + (still ? 0 : b * 0.3) + (cr ? -0.1 : 0), look.x * 0.75 - yaw * 0.4, m === "dance" ? Math.sin(q) * 0.14 : 0);
        if (m === "wave") to(s.rightArm.rotation, 0, 0, -2.7 + Math.sin(t * 9) * 0.32); else if (m === "dance") to(s.rightArm.rotation, -1.5 + Math.sin(q) * 1.1, 0, -0.25); else if (m === "swing") to(s.rightArm.rotation, -1.2 + Math.sin(t * 13) * 0.9, -0.2, 0); else to(s.rightArm.rotation, sw * 0.05, 0, -0.08 - sw * 0.03);
        if (m === "dance") to(s.leftArm.rotation, -1.5 - Math.sin(q) * 1.1, 0, 0.25); else to(s.leftArm.rotation, -sw * 0.05, 0, 0.08 + sw * 0.03);
        to(s.body.rotation, cr ? 0.45 : 0, 0, 0); to(s.rightLeg.rotation, m === "dance" ? Math.max(0, Math.sin(q)) * -0.5 : 0, 0, -0.02); to(s.leftLeg.rotation, m === "dance" ? Math.max(0, -Math.sin(q)) * -0.5 : 0, 0, 0.02);
        v.playerObject.position.y = m === "dance" ? Math.abs(Math.sin(q)) * 1.1 : cr ? -1.6 : 0;
      });
      void load(); ro = new ResizeObserver(() => { if (box.current) v.setSize(box.current.clientWidth, box.current.clientHeight); }); ro.observe(box.current);
      io = new IntersectionObserver(([e]) => { v.renderPaused = !e.isIntersecting; }); io.observe(box.current); addEventListener("pointermove", mouse, { passive: true });
    });
    return () => { dead = true; ro?.disconnect(); io?.disconnect(); removeEventListener("pointermove", mouse); viewer.current?.dispose(); viewer.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [skin, slim]);
  return <div ref={box} className={className} role="img" aria-label={label}><canvas ref={canvas} className="block cursor-grab touch-pan-y active:cursor-grabbing" /></div>;
}
