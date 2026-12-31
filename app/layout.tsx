import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Gujarat Samachar News Radar", description: "Newsroom story monitoring dashboard" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
