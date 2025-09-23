import React from "react";
import { CallMeClient } from "./CallMeClient";
import { Navigation } from "../_components/Navigation";

// Generate static params for all supported locales
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'es' },
    { locale: 'fr' }
  ];
}

export default async function CallMePage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  return (
    <div className="min-h-screen bg-secondary-50 grid-pattern">
      <Navigation />
      <CallMeClient />
    </div>
  );
}
