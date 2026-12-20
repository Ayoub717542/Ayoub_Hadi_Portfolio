// Small building blocks shared by the sections.

import { useState, type ReactNode } from 'react';
import { logoUrl } from '../techLogos';

// One page of the portfolio. On desktop it fills the screen and one scroll
// moves to the next page (see usePaging.ts). On phones pages are a normal list.
export function Page({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div
      id={id}
      className="page border-t border-line/70 py-12 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:border-t-0 lg:py-6"
    >
      <div className="reveal">{children}</div>
    </div>
  );
}

// "01 About ————" line at the top of a page. `aside` shows on the far end (e.g. "02 / 07").
export function Heading({ index, title, aside }: { index: string; title: string; aside?: ReactNode }) {
  return (
    <h2 className="mb-6 flex items-center gap-4">
      <span className="font-mono text-sm text-accent">{index}</span>
      <span className="font-display text-2xl font-semibold">{title}</span>
      <span className="h-px flex-1 bg-line" />
      {aside}
    </h2>
  );
}

// One tech name with its Simple Icons logo; text only when no logo is found.
function Tag({ name }: { name: string }) {
  const [logo, setLogo] = useState(() => logoUrl(name));

  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">
      {logo && (
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={() => setLogo(null)}
          className="size-3.5 shrink-0"
        />
      )}
      {name}
    </li>
  );
}

export function Tags({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item) => (
        <Tag key={item} name={item} />
      ))}
    </ul>
  );
}

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
