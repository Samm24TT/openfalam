"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function CurrentPageLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  const pathname = usePathname().replace(/\/$/, "");
  const destination = href.split("#")[0].replace(/\/$/, "");

  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={pathname === destination ? "page" : undefined}
      className={`${className} aria-[current=page]:font-bold aria-[current=page]:underline aria-[current=page]:decoration-2`}
    >
      {children}
    </Link>
  );
}
