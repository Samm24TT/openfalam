import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CurrentPageLink } from "./current-page-link";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenFalam | Falam–English Dictionary",
  description:
    "OpenFalam is a free, open-source Falam–English dictionary and linguistic dataset in development.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-canvas font-sans text-ink antialiased">
        <a
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-control focus:bg-canvas focus:px-4 focus:py-3"
          href="#main-content"
        >
          Skip to main content
        </a>
        <header className="border-b border-surface">
          <div className="site-container flex flex-col items-start gap-x-8 sm:flex-row sm:items-center sm:justify-between sm:py-3">
            <Link
              className="inline-flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-tight"
              href="/"
              prefetch={false}
            >
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-control bg-ink text-xs font-bold tracking-normal text-canvas"
              >
                OF
              </span>
              OpenFalam
            </Link>
            <nav aria-label="Primary">
              <ul className="flex flex-wrap gap-x-4 sm:gap-x-7">
                {[
                  ["Dictionary", "/#dictionary"],
                  ["Dataset", "/dataset/"],
                  ["Contribute", "/contribute/"],
                ].map(([label, href]) => (
                  <li key={href}>
                    <CurrentPageLink
                      className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline"
                      href={href}
                    >
                      {label}
                    </CurrentPageLink>
                  </li>
                ))}
                <li>
                  <a
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline-offset-4 hover:underline"
                    href="https://github.com/Samm24TT/openfalam"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <footer className="border-t border-surface">
          <div className="site-container flex flex-col items-start justify-between gap-x-8 py-4 text-sm sm:flex-row sm:items-center">
            <p className="font-semibold">OpenFalam Contributors</p>
            <nav aria-label="Project resources">
              <ul className="flex flex-wrap gap-x-5">
                <li>
                  <CurrentPageLink
                    className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-accent"
                    href="/about/"
                  >
                    About
                  </CurrentPageLink>
                </li>
                <li>
                  <a
                    className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent"
                    href="https://github.com/Samm24TT/openfalam"
                  >
                    Source code
                  </a>
                </li>
                <li>
                  <a
                    className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent"
                    href="https://github.com/Samm24TT/openfalam#licensing"
                  >
                    Licenses
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
