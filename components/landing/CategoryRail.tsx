import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { container, gutter } from "./styles";
import { SectionHeading } from "./SectionHeading";

// `value` is the category key /explore filters on. SALON, SPA, CLINIC and
// WELLNESS match the keys the explore page already knows; BARBER is the
// example key the admin category form suggests. Check it against the live
// category list in the admin panel.
const CATEGORIES = [
  { label: "Salon", value: "SALON", src: "/landing/cat-salon.webp", alt: "A hair salon with styling chairs" },
  { label: "Spa", value: "SPA", src: "/landing/cat-spa.webp", alt: "A client receiving a facial treatment" },
  { label: "Clinic", value: "CLINIC", src: "/landing/cat-clinic.webp", alt: "A doctor speaking with a patient" },
  { label: "Wellness", value: "WELLNESS", src: "/landing/cat-wellness.webp", alt: "A woman relaxing at a wellness retreat" },
  { label: "Barbershop", value: "BARBER", src: "/landing/cat-barbershop.webp", alt: "A barber cutting a client's hair" },
] as const;

/**
 * Category cards. A swipeable scroll-snap row on phones, a five-column grid
 * on desktop. Pure CSS, no JavaScript.
 */
export function CategoryRail(): React.JSX.Element {
  return (
    <section aria-labelledby="categories-title" className="py-8 sm:py-12">
      <div className={`${container} ${gutter}`}>
        <SectionHeading
          id="categories-title"
          title="Browse by category"
          action={{ href: "/explore", label: "See all" }}
        />
      </div>

      <ul
        className={`${container} ${gutter} fp-reveal mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain pb-1 sm:scroll-px-6 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible`}
      >
        {CATEGORIES.map((c) => (
          <li
            key={c.value}
            className="w-[42%] max-w-[11.5rem] shrink-0 snap-start sm:w-[30%] lg:w-auto lg:max-w-none"
          >
            <Link
              href={`/explore?category=${c.value}`}
              className="group fp-press relative block aspect-[4/5] overflow-hidden rounded-2xl bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Image
                src={c.src}
                alt={c.alt}
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 30vw, 42vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Scrim keeps the white label readable on any photo. */}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-12 pb-3 text-base font-semibold text-white">
                {c.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
