import * as React from "react";

const WORDS = ["Salon", "Barbershop", "Spa", "Wellness", "Clinic"] as const;

/** One run of the five words, twice, so a single row is wider than any phone. */
function Row({ hidden = false }: { hidden?: boolean }): React.JSX.Element {
  const items = [...WORDS, ...WORDS];
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 items-center ${hidden ? "fp-marquee-dup" : ""}`}
    >
      {items.map((word, i) => (
        <li
          key={`${word}-${i}`}
          // With reduced motion only the first five words are shown.
          className={`flex items-center ${i >= WORDS.length ? "fp-marquee-dup" : ""}`}
        >
          <span className="px-5 text-[13px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:px-7">
            {word}
          </span>
          <span
            aria-hidden
            className="size-1.5 rounded-full bg-gradient-to-br from-primary to-emerald-500"
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * A slim strip under the hero that slides sideways forever and shows the kinds
 * of places you can book. Decorative: the second copy is hidden from screen
 * readers, and with reduced motion it stands still.
 */
export function CategoryMarquee(): React.JSX.Element {
  return (
    <section
      aria-label="Kinds of places you can book"
      className="fp-marquee overflow-hidden border-y border-border bg-card/50 py-3.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
    >
      <div className="fp-marquee-track flex w-max">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
