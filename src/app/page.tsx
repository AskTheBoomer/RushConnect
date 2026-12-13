
import type { Metadata } from "next";
import { Suspense } from "react";

import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import HeroSection from "@/components/hero-section";
import AboutSection from "@/components/about-section";
import ServicesSection from "@/components/services-section";
import PhotoGallery from "@/components/photo-gallery";
import ReviewsSection from "@/components/reviews-section";
import ContactSection from "@/components/contact-section";
import ContactSectionLoader from "@/components/contact-section-loader";
import BusinessStructuredData from "@/components/business-structured-data";

// The homepage is the site's one public page; this is its official address.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        {/* 1. Hero */}
        <HeroSection />

        {/* 2. About */}
        <AboutSection />

        {/* 3. Services */}
        <ServicesSection />

        {/* 4. Our Work - Before and After Photo Gallery. Shows nothing until
            photos load, since it disappears when there are no photos. */}
        <Suspense fallback={null}>
          <PhotoGallery />
        </Suspense>

        {/* 5. Customer Reviews */}
        <Suspense
          fallback={
            <section
              id="reviews"
              className="bg-[#f8e9e7] px-5 py-24 text-center"
            >
              <p className="text-sm text-[#5f5a66]">
                Loading customer reviews...
              </p>
            </section>
          }
        >
          <ReviewsSection />
        </Suspense>

        {/* 6. Contact */}
        <Suspense fallback={<ContactSection />}>
          <ContactSectionLoader />
        </Suspense>
      </main>

      <SiteFooter />

      {/* Business details for search engines; nothing visible (#104). */}
      <Suspense fallback={null}>
        <BusinessStructuredData />
      </Suspense>
    </>
  );
}
