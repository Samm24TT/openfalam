import type { ReactNode } from "react";

export const repositoryUrl = "https://github.com/Samm24TT/openfalam";
export const repositoryFiles = `${repositoryUrl}/blob/main`;

export function InformationPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <div className="site-container pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div className="mx-auto max-w-3xl wrap-anywhere">
        <header className="border-b border-surface pb-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-prose leading-relaxed">{lead}</p>
        </header>
        <div className="mt-6 space-y-8">{children}</div>
      </div>
    </div>
  );
}

export function ResourceLinks({
  links,
}: {
  links: readonly (readonly [label: string, href: string])[];
}) {
  return (
    <ul role="list" className="mt-2 grid gap-x-6 sm:grid-cols-2">
      {links.map(([label, href]) => (
        <li key={href}>
          <a
            className="inline-flex min-h-11 items-center py-2 text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
            href={href}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
