import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenFalam | Falam–English Dictionary",
  description:
    "OpenFalam is a free, open-source Falam–English dictionary and linguistic dataset in development.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-stone-50 font-sans text-stone-950">{children}</body>
    </html>
  );
}
