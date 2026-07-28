import { createFileRoute } from "@tanstack/react-router";

import { BookShowcase } from "@/components/books/BookShowcase";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FeatureSplit } from "@/components/sections/FeatureSplit";
import { GallerySection } from "@/components/sections/GallerySection";
import { Hero } from "@/components/sections/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import libraryImg from "@/assets/library-setup.jpg";
import printingImg from "@/assets/printing.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Book Barn | More Than a Bookstore in Kannur, Bangalore" },
      {
        name: "description",
        content:
          "Academic books, story books, competitive books, school & office supplies, printing, Xerox, book fairs and library setup by Emerald Enterprises, Kannur, Bangalore.",
      },
      { property: "og:title", content: "The Book Barn | More Than a Bookstore" },
      {
        property: "og:description",
        content:
          "One-stop destination for books, school supplies, printing, Xerox and complete library setup in Bangalore.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BookStore",
          name: "The Book Barn",
          slogan: "More Than a Bookstore",
          parentOrganization: { "@type": "Organization", name: "Emerald Enterprises" },
          telephone: ["+919611772177", "+917022995778"],
          email: "print.emeraldenterprises@gmail.com",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Shop No. 6, Hennur Bagalur Main Road, Next to Sriram Luxor Apartments",
            addressLocality: "Kannur, Bangalore",
            postalCode: "560077",
            addressRegion: "Karnataka",
            addressCountry: "IN",
          },
          openingHours: ["Mo-Sa 09:00-21:00", "Su 10:00-14:00"],
        }),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout>
      <h1 className="sr-only">The Book Barn — More Than a Bookstore, Kannur, Bangalore</h1>
      <Hero />
      <AboutSection />
      <ServicesSection limit={6} />

      <BookShowcase
        eyebrow="Handpicked"
        title="Featured Books"
        description="Titles our team is recommending right now."
        filter="featured"
      />
      <BookShowcase
        eyebrow="Just In"
        title="New Arrivals"
        filter="newArrival"
        tone="surface"
      />
      <BookShowcase eyebrow="Loved by Readers" title="Best Sellers" filter="bestseller" />

      <WhyChooseUs />

      <FeatureSplit
        eyebrow="Printing & Xerox"
        title="Sharp prints, delivered when you need them"
        description="From a single project report to bulk school circulars — our in-store printing counter handles it all with quick turnaround."
        points={["Colour & B/W printing", "Photocopy / Xerox", "Spiral & hard binding", "Lamination", "Project printing", "Poster printing"]}
        image={printingImg}
        imageAlt="Wide-format printer producing a colour print"
        cta={{ label: "Printing Services", to: "/printing" }}
      />

      <FeatureSplit
        eyebrow="Library Setup"
        title="Complete libraries, planned and stocked end to end"
        description="We help schools, colleges, institutions and corporates build libraries that students actually use — from shelving layout to curated title lists."
        points={["School libraries", "College libraries", "Institution libraries", "Corporate libraries", "Cataloguing & labelling", "Periodic restocking"]}
        image={libraryImg}
        imageAlt="Bright, modern school library with wooden shelving"
        reverse
        tone="surface"
        cta={{ label: "Library Solutions", to: "/library-setup" }}
      />

      <GallerySection />
      <ContactSection />
    </SiteLayout>
  );
}
