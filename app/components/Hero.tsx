import React from 'react';
import Link from 'next/link';

const SAMPLE_REPORT = '/sample-report.pdf';

// Illustrative figures only - labelled as such on the card.
const MONTHS = [62, 66, 74, 70, 82, 90, 96, 93, 88, 68, 55, 44];

const FINDINGS = [
  { tag: 'סיכון גבוה', tone: 'bg-[#A63C06] text-white', text: 'חוזה השכירות מסתיים בעוד 7 חודשים', source: 'חוזה שכירות' },
  { tag: 'לבדיקה', tone: 'bg-[#FFE3C2] text-[#6B3200]', text: '38% מההכנסות מגיעות מלקוח אחד', source: 'אקסל הכנסות' },
  { tag: 'תקין', tone: 'bg-[#DCE8FF] text-[#173C94]', text: 'הוצאות השכר יציבות לאורך השנה', source: 'דוח רווח והפסד' },
];

/** The one primary action of the site, with the sample report next to it. */
export const HeroActions = ({ className = '' }: { className?: string }) => (
  <div className={`flex flex-wrap gap-3 max-w-[460px] ${className}`}>
    <Link
      href="/auth/signup"
      className="flex-auto flex items-center justify-center min-h-[56px] px-8 rounded-xl bg-primary hover:bg-primary-dark text-white text-lg font-bold no-underline transition-colors"
    >
      בדקו עסק בחינם
    </Link>
    <a
      href={SAMPLE_REPORT}
      target="_blank"
      rel="noopener"
      className="flex-auto flex items-center justify-center min-h-[56px] px-6 rounded-xl border-[1.5px] border-[#8496BC] text-navy hover:bg-white text-lg font-medium no-underline transition-colors"
    >
      צפו בדוח לדוגמה
    </a>
  </div>
);

const Hero = () => (
  <section className="bg-surface text-navy">
    <div className="max-w-[1240px] mx-auto px-6 py-10 md:py-[72px] flex flex-wrap items-center gap-x-[72px] gap-y-14">
      <div className="flex-[1_1_320px] min-w-0 flex flex-col gap-6">
        <h1 className="text-[clamp(40px,4.5vw,64px)] leading-[1.1] font-extrabold text-balance">
          קבלו ניתוח מדויק לפני רכישת עסק
        </h1>
        <p className="text-xl text-[#3A4766] max-w-[460px]">
          העלו את הדוחות והאקסלים של העסק שאתם שוקלים לרכוש. המערכת תסמן את הסיכונים ותראה מה כדאי לבדוק לפני שחותמים.
        </p>
        <HeroActions className="mt-2" />
        <p className="text-base text-[#3A4766]">
          המסלול החינמי כולל דוח נתונים. מעדיפים לדבר?{' '}
          <a href="tel:035252134" className="font-medium underline whitespace-nowrap text-navy">
            <bdi dir="ltr">03-5252134</bdi>
          </a>
        </p>
      </div>

      <section
        aria-label="דוח לדוגמה"
        className="flex-[1.25_1_320px] min-w-0 bg-[#fff] rounded-[18px] shadow-[0_24px_60px_rgba(15,27,61,0.14)] overflow-hidden"
      >
        <div className="bg-navy text-white px-5 md:px-7 py-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="text-xl font-bold">דוח סיכונים: עסק קייטרינג</h2>
          <span className="text-sm text-[#C9D6F2]">דוגמה, נתונים להמחשה בלבד</span>
        </div>

        <div className="px-5 md:px-7 pt-6 pb-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap justify-between gap-x-4">
            <h3 className="text-base font-bold">הכנסות לפי חודש</h3>
            <span className="text-[15px] font-medium text-[#A63C06]">ירידה בשלושת החודשים האחרונים</span>
          </div>
          <div
            role="img"
            aria-label="תרשים הכנסות חודשיות לדוגמה, עם ירידה בשלושת החודשים האחרונים"
            className="flex items-end gap-1.5 md:gap-2 h-[104px] border-b-[1.5px] border-[#C5D0E6]"
          >
            {MONTHS.map((height, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${i >= 9 ? 'bg-[#C2490C]' : 'bg-[#A9C1F5]'}`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div aria-hidden="true" className="flex justify-between text-sm leading-none text-[#52607F]">
            <span>ינואר</span>
            <span>דצמבר</span>
          </div>
        </div>

        <div className="px-5 md:px-7 pb-6">
          <h3 className="text-base font-bold mb-1">מה מצאנו במסמכים</h3>
          <ul className="list-none p-0 m-0 divide-y divide-[#DDE5F3]">
            {FINDINGS.map((f) => (
              <li key={f.tag} className="flex items-start gap-4 py-3.5 last:pb-0">
                <span className={`flex-none w-[88px] text-center rounded-md text-sm font-bold py-[3px] ${f.tone}`}>{f.tag}</span>
                <span className="min-w-0">
                  <span className="block font-medium">{f.text}</span>
                  <span className="block text-sm text-[#52607F]">מתוך: {f.source}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  </section>
);

export default Hero;
