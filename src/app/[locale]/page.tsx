import React from "react";
import Portfolio from "./_v2/Portfolio";

// Generate static params for all supported locales
export async function generateStaticParams() {
  return [{ locale: "en" }, { locale: "es" }, { locale: "fr" }];
}

// schema.org Person data so search engines and AI agents can read the profile without running JS.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Alejandro Martínez",
  url: "https://www.alex-mtz.dev",
  jobTitle: "Senior Software Engineer",
  worksFor: { "@type": "Organization", name: "Platzi", url: "https://platzi.com" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Harbour.Space University" },
    { "@type": "CollegeOrUniversity", name: "Université Grenoble Alpes" },
    { "@type": "CollegeOrUniversity", name: "Technological University of Chihuahua" },
  ],
  knowsLanguage: ["es", "fr", "en"],
  sameAs: [
    "https://www.linkedin.com/in/alejandro-martinez-116836120",
    "https://github.com/alexmtzrivero",
  ],
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Portfolio locale={locale} />
    </>
  );
}
