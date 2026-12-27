'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageHeader from '../components/PageHeader';

const PAYME_URL = 'https://live.payme.io/sale/template/SALE1753-798121K3-BHUKB5Y3-STJUNJYG';

const FEATURES = [
  'דוח נתונים',
  'נתונים אישיים',
  'ניתוח נתונים עסקי',
  'ניתוח מגמות',
  'ניתוח נתונים ברמה אישית',
  'שיחת יעוץ טלפונית',
];

const PLANS = [
  {
    name: 'חינם',
    price: '₪0',
    unit: '',
    terms: 'ללא תשלום',
    quota: 'דוח נתונים בסיסי',
    audience: 'להכיר את המערכת',
    included: ['דוח נתונים'],
    cta: 'התחילו בחינם',
    href: '/auth/signup',
  },
  {
    name: 'יזם',
    price: '₪590',
    unit: '',
    terms: 'תשלום חד פעמי',
    quota: 'בדיקה אחת של עסק',
    audience: 'למי שבוחן עסק מסוים',
    included: FEATURES,
    cta: 'בחרו במסלול',
    href: PAYME_URL,
    external: true,
  },
  {
    name: 'איש עסקים',
    price: '₪200',
    unit: 'לחודש',
    terms: 'מנוי חודשי, בהתחייבות ל-12 חודשים',
    quota: 'עד 12 ניתוחים בשנה + 6 בונוס',
    audience: 'למי שרוצה להשקיע בעסק עוד השנה, כולל ניתוח ברמה אישית',
    included: FEATURES.filter((f) => f !== 'שיחת יעוץ טלפונית'),
    cta: 'בחרו במסלול',
    href: '/contact',
    recommended: true,
  },
  {
    name: 'מקצועי',
    price: '₪200',
    unit: 'לחודש',
    terms: 'מנוי חודשי, בהתחייבות ל-12 חודשים',
    quota: 'עד 36 ניתוחים בשנה',
    audience: 'למתווכים, רו"ח, עו"ד ויועצים: יותר ניתוחים, בלי הניתוח ברמה אישית',
    included: ['דוח נתונים', 'ניתוח נתונים עסקי', 'ניתוח מגמות'],
    cta: 'בחרו במסלול',
    href: '/contact',
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col font-heebo">
      <Navbar />

      <PageHeader
        title="תמחור שקוף וברור"
        subtitle="התחילו בחינם עם דוח נתונים. הניתוח המלא זמין במסלולים בתשלום"
      />

      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {PLANS.map((plan) => {
              const button = `block w-full text-center py-3 px-6 rounded-xl font-bold no-underline transition-colors ${
                plan.recommended
                  ? 'bg-primary text-white hover:bg-primary-dark'
                  : 'border-[1.5px] border-[#8496BC] text-navy hover:bg-surface'
              }`;

              return (
                <div
                  key={plan.name}
                  className={`relative bg-[#fff] rounded-2xl p-7 flex flex-col text-navy ${
                    plan.recommended
                      ? 'border-2 border-primary shadow-[0_24px_60px_rgba(37,99,235,0.18)]'
                      : 'border border-[#DDE5F3]'
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-sm font-bold rounded-full px-4 py-1.5 whitespace-nowrap">
                      מומלץ
                    </span>
                  )}

                  <h2 className="text-2xl font-bold mb-3 text-center">{plan.name}</h2>
                  <p className="text-center mb-1">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    {plan.unit && <span className="text-lg font-medium ms-2">{plan.unit}</span>}
                  </p>
                  <p className="text-sm text-[#52607F] text-center min-h-[40px]">{plan.terms}</p>
                  <p className="font-bold text-center mt-3">{plan.quota}</p>
                  <p className="text-sm text-[#52607F] text-center mt-1 mb-6 min-h-[60px]">{plan.audience}</p>

                  <ul className="list-none p-0 mb-8 space-y-3 border-t border-[#DDE5F3] pt-6 flex-1">
                    {FEATURES.map((feature) => {
                      const has = plan.included.includes(feature);
                      return (
                        <li key={feature} className={`flex items-start gap-3 ${has ? '' : 'text-[#8A94AD]'}`}>
                          <span aria-hidden="true" className={`flex-none w-4 font-bold ${has ? 'text-primary' : ''}`}>
                            {has ? '✓' : '✗'}
                          </span>
                          <span>
                            {feature}
                            {!has && <span className="sr-only"> (לא כלול)</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {plan.external ? (
                    <a href={plan.href} target="_blank" rel="noopener noreferrer" className={button}>{plan.cta}</a>
                  ) : (
                    <Link href={plan.href} className={button}>{plan.cta}</Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
