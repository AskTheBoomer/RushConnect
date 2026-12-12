import { Suspense, cache, type ReactNode } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Shown while the saved About text loads, and if it is empty or can't be read.
const DEFAULT_STORY = [
  "A clean and comfortable environment can make everyday life feel easier. Evelyn Rush Solutions focuses on providing cleaning solutions with care, consistency, and attention to detail.",
  "Whether you are looking for help maintaining your home or preparing a space for a fresh start, the goal is to make your cleaning experience straightforward and welcoming.",
];

const DEFAULT_VALUES = [
  { title: "Care", description: "A thoughtful approach to every space." },
  { title: "Consistency", description: "Attention to the details that matter." },
  { title: "Comfort", description: "Helping create welcoming environments." },
  { title: "Attention", description: "Respect for the spaces entrusted to Evelyn's care." },
];

type Value = { title: string; description?: string };

// Card colors and icons, reused in order for each value.
const VALUE_STYLES: {
  accent: string;
  iconColor: string;
  iconBackground: string;
  icon: ReactNode;
}[] = [
  {
    accent: "#9dd3cb",
    iconColor: "#326b63",
    iconBackground: "#e4f3f0",
    icon: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9" />
        <path d="M9 21v-8h6v8" />
      </>
    ),
  },
  {
    accent: "#9dd3cb",
    iconColor: "#326b63",
    iconBackground: "#e4f3f0",
    icon: (
      <>
        <path d="M12 3c0 5-4 9-9 9 5 0 9 4 9 9 0-5 4-9 9-9-5 0-9-4-9-9Z" />
        <path d="M19 2v4M17 4h4" />
        <path d="M20 17v4M18 19h4" />
      </>
    ),
  },
  {
    accent: "#e28a8a",
    iconColor: "#b85f65",
    iconBackground: "#fbeeed",
    icon: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
    ),
  },
  {
    accent: "#a87bc7",
    iconColor: "#70438f",
    iconBackground: "#f0e8f6",
    icon: (
      <>
        <path d="M20 3c-9 0-15 5-15 11a6 6 0 0 0 6 6c6 0 11-6 11-17Z" />
        <path d="M3 22 16 9" />
        <path d="M9 16v-5M9 16h5" />
      </>
    ),
  },
];

// Turns "Reliability, attention to detail, and honest communication."
// into ["Reliability", "Attention to detail", "Honest communication"].
function splitValues(text: string): Value[] {
  return text
    .split(/[\n,;]+/)
    .map((item) =>
      item
        .trim()
        .replace(/^and\s+/i, "")
        .replace(/[.]+$/, "")
        .trim()
    )
    .filter(Boolean)
    .map((item) => ({
      title: item.charAt(0).toUpperCase() + item.slice(1),
    }));
}

const getAboutText = cache(async () => {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("page_content")
    .select("section, body")
    .eq("page", "about")
    .in("section", ["story", "values"]);

  if (error) {
    console.error("Unable to load About text:", error.message);
  }

  const saved = (section: string) =>
    (data?.find((row) => row.section === section)?.body ?? "").trim();

  const story = saved("story")
    .split(/\n+/)
    .map((paragraph: string) => paragraph.trim())
    .filter(Boolean);
  const values = splitValues(saved("values"));

  return {
    story: story.length > 0 ? story : DEFAULT_STORY,
    values: values.length > 0 ? values : DEFAULT_VALUES,
  };
});

function StoryParagraphs({ story }: { story: string[] }) {
  return story.map((paragraph, index) => (
    <p
      key={index}
      className={`${index === 0 ? "mt-7" : "mt-5"} max-w-xl text-base leading-8 text-[#5f5a66]`}
    >
      {paragraph}
    </p>
  ));
}

async function SavedStory() {
  const { story } = await getAboutText();
  return <StoryParagraphs story={story} />;
}

function ValueCards({ values }: { values: Value[] }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {values.map((value, index) => {
        const style = VALUE_STYLES[index % VALUE_STYLES.length];

        return (
          <article
            key={`${value.title}-${index}`}
            className="flex min-h-[160px] flex-col rounded-2xl border border-[#e5eeeb] bg-white p-6 shadow-[0_8px_24px_rgba(50,107,99,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
            style={{
              borderBottomColor: style.accent,
              borderBottomWidth: "3px",
            }}
          >
            {/* Value icon */}
            <div
              aria-hidden="true"
              className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor: style.iconBackground,
                color: style.iconColor,
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="27"
                height="27"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {style.icon}
              </svg>
            </div>

            {/* Value text */}
            <h3 className="font-display text-2xl font-medium text-[#1d1b22]">
              {value.title}
            </h3>

            {value.description && (
              <p className="mt-2 text-sm leading-6 text-[#5f5a66]">
                {value.description}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

async function SavedValues() {
  const { values } = await getAboutText();
  return <ValueCards values={values} />;
}

export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-gradient-to-br from-[#fcfbfd] via-[#f4faf9] to-[#dcefeb] py-24 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12">

        {/* About content */}
        <div>
          <p className="mb-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#326b63]">
            <span
              aria-hidden="true"
              className="h-0.5 w-10 rounded-full bg-[#9dd3cb]"
            />
            About Evelyn Rush Solutions
          </p>

          <h2
            id="about-heading"
            className="max-w-xl font-display text-3xl font-medium leading-[1.15] tracking-tight text-[#1d1b22] sm:text-4xl lg:text-5xl"
          >
            More than cleaning.
            <span className="mt-2 block italic text-[#326b63]">
              A thoughtful approach to your space.
            </span>
          </h2>

          <Suspense fallback={<StoryParagraphs story={DEFAULT_STORY} />}>
            <SavedStory />
          </Suspense>

          {/* Contact button */}
          <a
            href="#contact"
            className="mt-9 inline-flex items-center justify-center gap-3 rounded-full bg-[#9dd3cb] px-7 py-4 text-sm font-semibold text-[#1d1b22] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#85c4bb] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#326b63] focus-visible:ring-offset-4"
          >
            Connect with Evelyn
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* Brand values */}
        <Suspense fallback={<ValueCards values={DEFAULT_VALUES} />}>
          <SavedValues />
        </Suspense>
      </div>
    </section>
  );
}
