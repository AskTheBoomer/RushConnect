
import { Suspense, cache } from "react";
import { connection } from "next/server";
import BrandLogo from "@/components/brand-logo";
import { createClient } from "@/lib/supabase/server";

// Shown while the saved text loads, and if it is empty or can't be read,
// so the homepage is never blank.
const DEFAULT_TEXT = {
  intro:
    "Evelyn Rush Solutions is here to give your home or business the refined look you have been longing for.",
  name: "Evelyn Rush Solutions",
  tagline: "The Elements of Speed",
};

type HeroField = keyof typeof DEFAULT_TEXT;

// The home intro, business name, and tagline the owner saves in the
// Admin Portal (Content page). Loaded once per request for all three spots.
const getHeroText = cache(async (): Promise<Record<HeroField, string>> => {
  await connection();

  const supabase = await createClient();

  const [info, intro] = await Promise.all([
    supabase
      .from("business_info")
      .select("name, tagline")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("page_content")
      .select("body")
      .eq("page", "home")
      .eq("section", "intro")
      .maybeSingle(),
  ]);

  if (info.error) {
    console.error("Hero business information loading failed:", info.error);
  }

  if (intro.error) {
    console.error("Hero intro loading failed:", intro.error);
  }

  return {
    intro: intro.data?.body?.trim() || DEFAULT_TEXT.intro,
    name: info.data?.name?.trim() || DEFAULT_TEXT.name,
    tagline: info.data?.tagline?.trim() || DEFAULT_TEXT.tagline,
  };
});

async function SavedText({ field }: { field: HeroField }) {
  const text = await getHeroText();
  return text[field];
}

function HeroText({ field }: { field: HeroField }) {
  return (
    <Suspense fallback={DEFAULT_TEXT[field]}>
      <SavedText field={field} />
    </Suspense>
  );
}

export default function HeroSection() {
  return (
    <section
  id="home"
  className="relative isolate overflow-hidden bg-[#f5f1f8]"
>
  {/* Background photograph */}
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-[url('/hero-background.webp')] bg-cover bg-right bg-no-repeat"
  />

  {/* Soft overlay for text readability */}
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f5f1f8]/95 via-[#f5f1f8]/50 to-transparent"
  />


      {/* Main hero content */}
      <div className="relative z-10 mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 pb-36 pt-20 sm:px-8 lg:grid-cols-2 lg:px-12 lg:pb-40 lg:pt-28">
        <div className="relative">

          {/* Branding color accents */}
          <div aria-hidden="true" className="mb-6 flex gap-2">
            <span className="h-2 w-10 rounded-full bg-[#a87bc7]" />
            <span className="h-2 w-10 rounded-full bg-[#9dd3cb]" />
            <span className="h-2 w-10 rounded-full bg-[#e28a8a]" />
          </div>

          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#70438f]">
            Residential and Small Business Cleaning
          </p>

          <h1 className="max-w-xl font-display text-4xl font-medium leading-[1.15] tracking-tight text-[#1d1b22] sm:text-5xl lg:text-6xl">
            A cleaner space.
            <span className="mt-2 block italic text-[#70438f]">
              A more comfortable life.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#5f5a66] sm:text-lg">
            <HeroText field="intro" />
          </p>

          {/* Action buttons */}
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-full bg-[#70438f] px-7 py-4 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#593373] hover:shadow-lg"
            >
              Request Information
              <span aria-hidden="true" className="ml-3">
                →
              </span>
            </a>

            <a
              href="#services"
              className="inline-flex items-center justify-center rounded-full border border-[#70438f] bg-white/40 px-7 py-4 text-sm font-semibold text-[#70438f] transition-all hover:-translate-y-0.5 hover:bg-white"
            >
              Explore Services
            </a>
          </div>

          {/* Business statement */}
          <div className="mt-12 flex items-center gap-3">
            <span className="h-10 w-1 rounded-full bg-[#70438f]" />
            <p className="text-sm italic leading-6 text-[#5f5a66]">
              Care, consistency, and attention to detail.
            </p>
          </div>
        </div>

        {/* Original business card */}
        <div className="relative mx-auto flex w-full max-w-lg flex-col items-center rounded-[2rem] border border-white bg-white px-4 py-14 text-center shadow-[0_20px_45px_rgba(70,40,90,0.18)] sm:px-6 sm:py-16">
          <BrandLogo size="lg" />

          <p className="mt-8 font-script text-3xl text-[#1d1b22] sm:text-5xl lg:text-4xl xl:text-5xl">
            <HeroText field="tagline" />
          </p>

          <p className="mt-6 font-display text-sm uppercase tracking-[0.22em] text-[#5f5a66]">
            <HeroText field="name" />
          </p>
        </div>
      </div>


      {/* Soft decorative branding waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 lg:h-40"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="purpleWave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a87bc7" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#a87bc7" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="tealWave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9dd3cb" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#9dd3cb" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="coralWave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e28a8a" stopOpacity="0.50" />
              <stop offset="100%" stopColor="#e28a8a" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            fill="url(#purpleWave)"
            d="M0,25 C300,150 500,145 800,55 C1100,-15 1280,50 1440,90 L1440,160 L0,160 Z"
          />

          <path
            fill="url(#tealWave)"
            d="M0,90 C300,175 550,120 850,65 C1100,10 1300,55 1440,105 L1440,160 L0,160 Z"
          />

          <path
            fill="url(#coralWave)"
            d="M0,145 C350,175 650,160 950,85 C1160,30 1300,45 1440,70 L1440,160 L0,160 Z"
          />
        </svg>
      </div>

      {/* Seamless transition into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#f9f8fa] to-transparent"
      />

    </section>
  );
}
