import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const schibstedGrotesk = localFont({
  src: "../../node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2",
  weight: "700", style: "normal", variable: "--font-schibsted-grotesk", display: "swap", fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const instrumentSans = localFont({
  src: [
    { path: "../../node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-instrument-sans", display: "swap", fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const dmMono = localFont({
  src: [
    { path: "../../node_modules/@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-dm-mono", display: "swap", fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  title: { default: "Lia POS", template: "%s | Lia POS" },
  description: "Kasir Kedai Lia 287 dan Lia Salon.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className={`${schibstedGrotesk.variable} ${instrumentSans.variable} ${dmMono.variable}`}><body>{children}</body></html>;
}
