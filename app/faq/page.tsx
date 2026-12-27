'use client';

import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageHeader from '../components/PageHeader';

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQPage() {
  const [openItem, setOpenItem] = useState<number | null>(null);

  const faqData: FAQItem[] = [
    {
      question: "למה שאני אשתמש בשירות הזה ולא פשוט אשאל את רואה החשבון שלי?",
      answer: "רואה החשבון בודק דוחות עבר בלבד. SmartRisk מנתח סיכונים נסתרים ומבוסס על מודלים מתקדמים, דאטה עדכנית ובינה מלאכותית – כך שתקבל תמונה עדכנית, אובייקטיבית ומעמיקה שלא תמצא אצל רואה החשבון הרגיל."
    },
    {
      question: "כמה השירות אמין? זה באמת מבוסס על AI?",
      answer: "כן. המערכת שלנו משתמשת באינטליגנציה מלאכותית מתקדמת של OpenAI עם אלפי דגימות, ועד היום הדוחות סיפקו ערך אמיתי לרוכשים ומוכרים כאחד. כל דוח נבדק ומבוקר כל הזמן."
    },
    {
      question: "אני מפחד שהמידע יגיע לצד שלישי או שיפרצו לי לנתונים.",
      answer: "שמירה על פרטיותך ואבטחת המידע שלך היא ערך עליון אצלנו. הקבצים נשמרים באחסון פרטי, ומעובדים על ידי ספקי שירות הפועלים עבורנו (כולל ספק AI) לצורך הפקת הדוח בלבד."
    },
    {
      question: "תוך כמה זמן אקבל את הדוח?",
      answer: "ברוב המקרים הדוח מוכן תוך 48 שעות ממסירת כל הנתונים. תוכל לעקוב אונליין ולקבל עדכון מידי כשהדוח מוכן."
    },
    {
      question: "מה אני עושה עם הדוח אחר כך?",
      answer: "הדוח שלנו נועד להעניק לך יתרון בקנייה או במכירה – לקבל החלטות, לנהל מו\"מ טוב יותר מול קונים/מוכרים, ואפילו להציג לבנקים או משקיעים."
    },
    {
      question: "זה לא עוד דוח גנרי?",
      answer: "ממש לא. כל דוח מותאם אישית לעסק שלכם ומבוסס על נתונים פיננסיים, מגמות שוק, תחרות, עובדים ועוד. לא תקבלו תבנית – תקבלו תובנות ממוקדות ומעשיות."
    },
    {
      question: "יקר לי / המחיר גבוה.",
      answer: "טעויות בעסקאות כאלה עולות עשרות אלפי שקלים ואף יותר. השירות שלנו במחיר הוגן, והוא חוסך ללקוחותינו סכומים גדולים וטעויות יקרות."
    },
    {
      question: "יש לכם ניסיון גם בעסקים קטנים?",
      answer: "בוודאי! SmartRisk מותאם לעסקים בכל גודל – מהקטנים ביותר ועד הגדולים. השיטה שלנו מאפשרת דוח מדויק גם לעסק קטן ומקומי."
    }
  ];

  const toggleItem = (index: number) => {
    setOpenItem(prev => 
      prev === index ? null : index
    );
  };

  return (
    <div className="min-h-screen flex flex-col font-heebo">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Heebo:wght@100;200;300;400;500;600;700;800;900&display=swap');
        
        * {
          font-family: 'Heebo', sans-serif;
        }
        
        .faq-question {
          color: white !important;
        }
        
        .faq-question:hover {
          color: white !important;
        }
        
        /* Override global white-on-white prevention for FAQ questions */
        .faq-section .faq-question {
          color: #0F1B3D !important;
        }
        
        .faq-section button .faq-question {
          color: #0F1B3D !important;
        }
        
        /* FAQ Answer Animation Styles */
        .faq-answer {
          max-height: 0;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0;
          transform: translateY(10px);
        }
        
        .faq-answer.open {
          max-height: 200px;
          opacity: 1;
          transform: translateY(0);
        }
        
        /* Smooth icon rotation */
        .faq-icon {
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .faq-icon.rotated {
          transform: rotate(180deg);
        }
      `}</style>
      
      {/* Navbar */}
      <Navbar />
      
      <PageHeader
        title="שאלות נפוצות"
        subtitle="תשובות לשאלות הנפוצות ביותר על השירות שלנו"
      />

      {/* FAQ Section */}
      <section className="faq-section py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
                         <div className="space-y-8">
              {faqData.map((item, index) => (
                <div key={index} className="bg-white border border-[#DDE5F3] rounded-lg overflow-hidden">
                                                                                                                           <button
                         onClick={() => toggleItem(index)}
                         className="w-full px-8 py-6 text-right transition-colors duration-200 flex items-center group rounded-t-lg bg-white hover:bg-surface text-navy">
                         <div className="flex-shrink-0 bg-surface rounded-full p-2 group-hover:bg-white transition-all duration-300 ml-4">
                           <svg
                             className={`faq-icon w-5 h-5 text-primary ${
                               openItem === index ? 'rotated' : ''
                             }`}
                             fill="none"
                             stroke="currentColor"
                             viewBox="0 0 24 24"
                           >
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                           </svg>
                         </div>
                         <span className="faq-question text-lg font-semibold flex-1 text-right">{item.question}</span>
                       </button>
                  <div className={`faq-answer ${openItem === index ? 'open' : ''}`}>
                    <div className="px-8 py-6 bg-white rounded-b-lg" style={{ border: 'none' }}>
                      <p className="text-gray-800 leading-relaxed text-base">{item.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <Footer />
    </div>
  );
} 