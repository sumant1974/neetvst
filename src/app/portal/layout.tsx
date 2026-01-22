import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "../globals.css";

export const metadata: Metadata = {
  title: "NEET VST Portal",
  description: "NEET Very Similar Test Portal - Practice tests for NEET preparation",
};

const opensans = Open_Sans({
  display: "fallback",
  subsets: ["latin"]
})

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${opensans.className} portal-layout`}>
      {children}
    </div>
  );
}
