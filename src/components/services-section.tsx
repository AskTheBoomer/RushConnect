
import Image from "next/image";

const services = [
  {
    name: "Cleaning",
    image: "/services/cleaning.webp",
    imageAlt: "Cleaning supplies with lavender and purple cleaning cloths",
    headingColor: "#70438f",
    headingText: "#ffffff",
    buttonColor: "#a87bc7",
    description:
      "Residential cleaning services include light and deep cleaning, move-in and move-out cleaning, and short-term rental (Airbnb) turnover services. Cleaning equipment and supplies include a power scrubber, vacuum, and upholstery/carpet cleaner to help provide thorough, detailed cleaning throughout the home.",
  },
  {
    name: "Organization",
    image: "/services/organization.webp",
    imageAlt: "Organized shelving with storage baskets and folded towels",
    headingColor: "#9dd3cb",
    headingText: "#1d1b22",
    buttonColor: "#9dd3cb",
    description:
      "Not sure where or how to begin? I bring strong organizational skills and an efficient, motivating approach to every project. I have experience with clean-outs and the removal of household, garage, and storage items. I can help you sort through belongings, decide what to keep, donate, purge, or store creating a more organized and functional space.",
  },
  {
    name: "Laundry and Ironing",
    image: "/services/laundry-ironing.webp",
    imageAlt: "Freshly folded towels beside an iron and laundry basket",
    headingColor: "#1d1b22",
    headingText: "#ffffff",
    buttonColor: "#d9d8dc",
    description:
      "In-home laundry services include sorting, stain treatment, washing, drying, folding, ironing, and putting clothing away. Additional assistance is available with seasonal clothing organization, sorting items for donation, and donation drop-offs. Laundry products are not provided due to individual client preferences. Minimum 2-hour service.",
  },
  {
    name: "Packing & Unpacking",
    image: "/services/packing-unpacking.webp",
    imageAlt: "Moving boxes and packing supplies in a bright room",
    headingColor: "#e28a8a",
    headingText: "#1d1b22",
    buttonColor: "#e28a8a",
    description:
      "Assistance with packing and unpacking household items for moves. Services include organizing belongings, carefully wrapping fragile items, labeling boxes, unpacking at the new location, and arranging items to make the moving process more efficient and manageable.",
  },
];

export default function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-white py-12"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-3 flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#9dd3cb] sm:w-24"
            />

            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1d1b22]">
              What Is Offered
            </p>

            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#a87bc7] sm:w-24"
            />
          </div>

          <h2
            id="services-heading"
            className="font-display text-3xl font-medium leading-tight tracking-tight text-[#1d1b22] sm:text-4xl lg:text-[40px]"
          >
            Cleaning solutions for
            <span className="mt-1 block italic text-[#70438f]">
              the spaces that matter.
            </span>
          </h2>

          <p className="mt-4 text-base leading-7 text-[#5f5a66]">
            Explore personalized home services designed to make
            everyday living, cleaning, and organization easier.
          </p>
        </div>

        {/* Service cards */}
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <article
              key={service.name}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#e9e4ee] bg-white shadow-[0_6px_20px_rgba(29,27,34,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >

              {/* Service photograph */}
              <div className="relative aspect-[2/1] w-full overflow-hidden xl:aspect-[2.4/1]">
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Colored service heading */}
              <div
                className="flex min-h-[52px] items-center justify-center px-3 py-2 text-center"
                style={{
                  backgroundColor: service.headingColor,
                  color: service.headingText,
                }}
              >
                <h3 className="font-display text-xl font-semibold leading-snug">
                  {service.name}
                </h3>
              </div>

              {/* Service description */}
              <div className="flex flex-1 flex-col p-5">
                <p className="flex-1 text-sm leading-6 text-[#3d3846]">
                  {service.description}
                </p>

                {/* Inquiry button */}
                <a
                  href="#contact"
                  aria-label={`Make an inquiry about ${service.name}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-full px-4 py-3 text-sm font-semibold text-[#1d1b22] transition-all duration-200 hover:brightness-95 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70438f] focus-visible:ring-offset-4"
                  style={{
                    backgroundColor: service.buttonColor,
                  }}
                >
                  Make an inquiry
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
