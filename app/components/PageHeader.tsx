import React from 'react';

/** Shared top-of-page band, so every page opens the same way as the homepage. */
const PageHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <section className="bg-surface text-navy py-14 md:py-16">
    <div className="container mx-auto px-4 text-center max-w-4xl">
      <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4 text-navy">{title}</h1>
      {subtitle && <p className="text-xl text-[#3A4766] leading-relaxed">{subtitle}</p>}
    </div>
  </section>
);

export default PageHeader;
