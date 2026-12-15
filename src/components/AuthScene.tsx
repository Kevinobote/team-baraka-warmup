import type { ReactNode } from "react";

const PETALS = Array.from({ length: 12 }, (_, i) => i * 30);
const DOTS = Array.from({ length: 24 }, (_, i) => i * 15);

/** Login and sign-up: a kanga cloth with its saying on one side, the form on the other. */
export function AuthScene({ children }: { children: ReactNode }) {
  return (
    <div className="grid flex-1 grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1">
      <Cloth />
      <main className="flex flex-col justify-center px-4 py-8 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <p className="font-display text-3xl font-bold">Baraka To-Do</p>
          <p className="mt-2 mb-8 text-muted">
            Make a list, tick things off, and watch its cloth print as you go.
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}

function Cloth() {
  return (
    <div data-cloth="red" data-motif="cashew" className="cloth cloth-frame">
      <div className="cloth-field flex flex-col items-center justify-center gap-8 p-3 text-center lg:px-8 lg:py-12">
        <svg aria-hidden viewBox="0 0 400 400" className="medallion hidden w-full max-w-sm lg:block">
          <circle cx="200" cy="200" r="198" />
          <circle cx="200" cy="200" r="195" fill="var(--cloth)" />
          {DOTS.map((angle) => (
            <circle key={angle} cx="200" cy="20" r="5" transform={`rotate(${angle} 200 200)`} />
          ))}
          {PETALS.map((angle) => (
            <path
              key={angle}
              d="M200 38c22 18 28 46 14 68-4 7-9 11-14 14-5-3-10-7-14-14-14-22-8-50 14-68Z"
              transform={`rotate(${angle} 200 200)`}
            />
          ))}
          <circle cx="200" cy="200" r="76" className="medallion-ink" />
          <circle cx="200" cy="200" r="66" fill="var(--cloth)" />
          {PETALS.map((angle) => (
            <path key={angle} d="M200 140l9 34h-18Z" transform={`rotate(${angle} 200 200)`} />
          ))}
          <circle cx="200" cy="200" r="20" className="medallion-ink" />
        </svg>
        {/* Every kanga carries a saying. This one is a Swahili proverb. */}
        <p className="cloth-saying">
          <span lang="sw" className="block font-display text-xl leading-tight font-bold text-balance uppercase lg:text-4xl">
            Haba na haba hujaza kibaba
          </span>
          <span className="mt-1 block lg:mt-2">Little by little fills the measure</span>
        </p>
      </div>
    </div>
  );
}
