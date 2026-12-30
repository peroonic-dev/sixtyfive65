import type { Metadata, Viewport } from "next";
import { Jersey_15, Onest } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";
const pixel = Jersey_15({ subsets: ["latin"], weight: "400", variable: "--f-pixel" });
const body = Onest({ subsets: ["latin"], variable: "--f-body" });
export const metadata: Metadata = { metadataBase: new URL("https://sixtyfive65.gatouhc.com"), title: { default: "SixtyFive65", template: "%s | SixtyFive65" }, description: "Minecraft PvP player. Tiers, day ones, music and the GatoUHC Discord.", openGraph: { title: "SixtyFive65", images: ["/img/og.jpg"] }, twitter: { card: "summary_large_image" } };
export const viewport: Viewport = { themeColor: "#1a0a1e" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${pixel.variable} ${body.variable}`}><body><Shell>{children}</Shell></body></html>;
}
