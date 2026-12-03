import Link from "next/link";
import type { CSSProperties } from "react";
import { preload } from "react-dom";
import HeroVideo, { DESKTOP_MEDIA, HERO, MOBILE_MEDIA } from "./HeroVideo";

// Page links: a right-hand menu column on desktop, a row of buttons under the text on phones
const heroLinks = [
  { label: "About", hint: "Who we are", href: "/about" },
  { label: "Services", hint: "What we offer", href: "/services" },
  { label: "Jobs", hint: "Open roles", href: "/careers" },
  { label: "Gallery", hint: "Moments & milestones", href: "/gallery" },
  { label: "Contact Us", hint: "Talk to us", href: "/contact" },
];

// Staggered entrance that starts after the video has faded in
const reveal = (delayMs: number): CSSProperties => ({ animationDelay: `${delayMs}ms` });

export default function Hero() {
  // Fetch the first frame early so the intro starts on a sharp image, not a blank screen
  // (only the one matching the screen size is fetched)
  preload(HERO.mobile.poster, { as: "image", fetchPriority: "high", media: MOBILE_MEDIA });
  preload(HERO.desktop.poster, { as: "image", fetchPriority: "high", media: DESKTOP_MEDIA });

  return (
    // Sticky: the video stays pinned while the next section slides up over it
    // Video fills the whole screen with the content over it (portrait on phones, landscape on desktop).
    <section className="sticky top-0 z-0 flex h-svh w-full flex-col overflow-hidden bg-white lg:block">
      <div className="absolute inset-0 overflow-hidden">
        <div className="hero-scroll absolute inset-0">
          {/* The reveal is pure CSS, so it starts on first paint instead of waiting for JavaScript */}
          <HeroVideo />
        </div>
      </div>

      {/* Phones/tablets: light fades at the top (logo) and bottom (text) so navy text stays readable */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/85 to-transparent lg:hidden" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-white via-white/85 to-transparent lg:hidden" />

      {/* Desktop: soft light wash on the left and bottom so the navy text stays readable over the video */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden w-3/5 bg-gradient-to-r from-white/70 via-white/30 to-transparent lg:block"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-white/50 to-transparent lg:block" />
      {/* Desktop: matching wash on the right, behind the page links */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 bg-gradient-to-l from-white/75 via-white/40 to-transparent lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-1/4 hidden h-[520px] w-[620px] rounded-full bg-[#79a7d8]/25 blur-[120px] lg:block"
      />

      {/* Same width as the header, so the heading lines up under the logo */}
      <div className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col justify-end gap-5 px-5 pb-[84px] pt-24 text-[#0d2142] sm:gap-6 sm:px-10 sm:pb-[100px] lg:h-full lg:flex-row lg:items-center lg:justify-between lg:gap-20 xl:gap-28 lg:bg-transparent lg:pb-8 lg:pt-28">
        {/* Left column. Phones: sits low, under the video's faces. Desktop: centred, level with the menu on the right */}
        <div className="flex flex-col justify-end lg:min-w-0 lg:flex-1 lg:justify-center">
          <p
            style={reveal(1000)}
            className="motion-safe:animate-fade-up flex items-center gap-2 text-[0.65rem] font-medium tracking-[0.08em] text-[#0d2142]/80 sm:text-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#79a7d8]" />
            OVERSEAS JOB PLACEMENT · MANGALURU
          </p>
          <h1
            style={reveal(1150)}
            className="motion-safe:animate-fade-up mt-2 max-w-[15ch] text-[1.6rem] font-semibold leading-[0.95] tracking-[-0.04em] sm:mt-4 sm:max-w-[18ch] sm:text-[2.6rem] lg:max-w-[20ch] lg:text-[2.9rem] xl:text-[3.1rem]"
          >
            <span className="block">CONNECTING AMBITIOUS PROFESSIONALS</span>
            <span className="block text-[#3f74b5]">WITH GLOBAL OPPORTUNITIES</span>
          </h1>
        </div>

        {/* Right column (desktop): the site's pages, centred on the same line as the heading block on the left.
            Phones/tablets: the same links as a wrapping row of buttons under the text. */}
        <nav aria-label="Pages" className="lg:flex lg:w-64 lg:shrink-0 lg:flex-col">
          <p
            style={reveal(1300)}
            className="motion-safe:animate-fade-up hidden items-center justify-end gap-2 text-sm font-medium tracking-[0.08em] text-[#0d2142]/80 lg:flex"
          >
            EXPLORE
            <span className="h-1.5 w-1.5 rounded-full bg-[#79a7d8]" />
          </p>
          <ul className="flex flex-wrap gap-2 border-t border-[#0d2142]/10 pt-4 sm:pt-5 lg:mt-3 lg:block lg:border-t-0 lg:pt-0">
            {heroLinks.map((link, i) => (
              <li
                key={link.href}
                style={reveal(1400 + i * 100)}
                className="motion-safe:animate-fade-up lg:border-t lg:border-[#0d2142]/10 lg:last:border-b"
              >
                <Link
                  href={link.href}
                  className="group flex items-center gap-2 rounded-full border border-[#0d2142]/12 bg-white/85 px-3.5 py-2 text-[0.8rem] font-medium shadow-sm backdrop-blur transition-colors hover:bg-white sm:px-4 sm:text-sm lg:justify-between lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-3 lg:shadow-none lg:backdrop-blur-none lg:hover:bg-transparent"
                >
                  {/* Link arrow on the left on desktop, so the words stay flush right */}
                  <svg
                    className="hidden shrink-0 text-[#0d2142]/35 transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#3f74b5] lg:block"
                    width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden
                  >
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                  <span className="lg:text-right">
                    <span className="block whitespace-nowrap tracking-tight transition-colors group-hover:text-[#3f74b5] lg:text-[1.45rem] lg:font-semibold lg:leading-tight lg:tracking-[-0.03em] xl:text-[1.6rem]">
                      {link.label}
                    </span>
                    <span className="hidden text-[0.72rem] text-[#0d2142]/60 lg:block">{link.hint}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Darkens everything as the next section covers the hero */}
      <div aria-hidden className="hero-shade pointer-events-none absolute inset-0 bg-black opacity-0" />
    </section>
  );
}
