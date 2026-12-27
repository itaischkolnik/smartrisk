'use client';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero, { HeroActions } from './components/Hero';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col font-heebo">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Heebo:wght@100;200;300;400;500;600;700;800;900&display=swap');
        @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');
        @import url('https://fonts.googleapis.com/icon?family=Material+Icons');
        
        * {
          font-family: 'Heebo', sans-serif;
        }
      `}</style>
      
      {/* Navbar */}
      <Navbar />
      
      <main className="min-h-screen">
        <Hero />

        {/* Features Section */}
        <section className="py-10 md:py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">למה לבחור בנו?</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                המערכת המתקדמת ביותר לניתוח סיכונים ובדיקת כדאיות עסקית
              </p>
            </div>
            
                         <div className="grid md:grid-cols-3 gap-3 md:gap-8">
               {/* Card 1 */}
               <div className="bg-white rounded-lg shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 items-center text-right md:text-center">
                 <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-full flex items-center justify-center md:mx-auto md:mb-4">
                   <i className="fas fa-lightbulb text-2xl text-blue-600"></i>
                 </div>
                 <h3 className="text-lg md:text-xl font-bold text-gray-900 md:mb-3">ניתוח AI חכם</h3>
                 <p className="text-gray-600">קבלו תובנות מדויקות תוך שניות</p>
               </div>

               {/* Card 2 */}
               <div className="bg-white rounded-lg shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 items-center text-right md:text-center">
                 <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-full flex items-center justify-center md:mx-auto md:mb-4">
                   <i className="fas fa-check-circle text-2xl text-blue-600"></i>
                 </div>
                 <h3 className="text-lg md:text-xl font-bold text-gray-900 md:mb-3">הערכת כדאיות מיידית</h3>
                 <p className="text-gray-600">חישוב החזר השקעה, רווחיות וסיכונים</p>
               </div>

               {/* Card 3 */}
               <div className="bg-white rounded-lg shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 items-center text-right md:text-center">
                 <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-full flex items-center justify-center md:mx-auto md:mb-4">
                   <i className="fas fa-file-alt text-2xl text-blue-600"></i>
                 </div>
                 <h3 className="text-lg md:text-xl font-bold text-gray-900 md:mb-3">עובד עם הקבצים שלכם</h3>
                 <p className="text-gray-600">דוחות, אקסלים ומידע שאתם מזינים</p>
               </div>
             </div>
          </div>
        </section>

        {/* How uploaded files are kept. Every line here must stay true of the code. */}
        <section className="py-14 bg-navy text-white">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-3xl lg:text-4xl font-bold text-center mb-10 text-white">
              איך נשמרים המסמכים שאתם מעלים
            </h2>
            <ul className="list-none p-0 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
              {[
                { icon: 'fa-lock', title: 'לא פתוחים לציבור', text: 'הקבצים והדוח נשמרים באחסון פרטי. הגישה אליהם היא לכם ולצוות SmartRisk המורשה.' },
                { icon: 'fa-clock', title: 'קישורים שפג תוקפם', text: 'צפייה באתר נפתחת בקישור קצר מועד. הקישור לדוח שנשלח אליכם תקף 30 יום.' },
                { icon: 'fa-microchip', title: 'ניתוח בעזרת AI', text: 'לצורך הפקת הדוח המסמכים מעובדים על ידי ספק AI חיצוני, בחיבור מוצפן.' },
              ].map((item) => (
                <li key={item.title} className="bg-white/10 rounded-xl p-6 text-center">
                  <i className={`fas ${item.icon} text-2xl text-[#A9C1F5] mb-3`} aria-hidden="true"></i>
                  <h3 className="text-xl font-bold mb-2 text-white">{item.title}</h3>
                  <p className="text-[#C9D6F2]">{item.text}</p>
                </li>
              ))}
            </ul>
            <p className="text-center mt-8">
              <a href="/privacy" className="text-white underline">מדיניות הפרטיות המלאה</a>
            </p>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-10 md:py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-8 text-navy">איך זה עובד?</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                תהליך פשוט בארבעה שלבים שיעזור לכם לקבל את כל המידע הדרוש<br></br>לקבלת החלטה מושכלת:
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-8">
              {/* Step 1 - Business Details */}
              <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 content-start hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 md:mb-6">
                  <i className="fas fa-building text-2xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1 md:mb-3 text-right">פרטי העסק</h3>
                <p className="text-gray-600 text-right">הזינו את המידע הבסיסי אודות העסק שאתם שוקלים לרכוש, כולל תחום פעילות, גודל ומיקום</p>
              </div>
              
              {/* Step 2 - Upload Financial Reports */}
              <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 content-start hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 md:mb-6">
                  <i className="fas fa-cloud-upload-alt text-2xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1 md:mb-3 text-right">העלאת דוחות כספיים</h3>
                <p className="text-gray-600 text-right">העלו דוחות כספיים, קבצי אקסל ומסמכים נוספים המתארים את פעילות העסק</p>
              </div>
              
              {/* Step 3 - AI Analysis */}
              <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 content-start hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 md:mb-6">
                  <i className="fas fa-microchip text-2xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1 md:mb-3 text-right">ניתוח חכם מבוסס AI</h3>
                <p className="text-gray-600 text-right">המערכת מנתחת את כל הנתונים באמצעות אלגוריתמים מתקדמים ולמידת מכונה</p>
              </div>
              
              {/* Step 4 - Detailed Report */}
              <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 grid grid-cols-[auto_1fr] md:block gap-x-4 content-start hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="row-span-2 w-12 h-12 md:w-16 md:h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 md:mb-6">
                  <i className="fas fa-chart-bar text-2xl"></i>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1 md:mb-3 text-right">קבלת דוח מפורט</h3>
                <p className="text-gray-600 text-right">קבלו דוח מקיף עם תובנות והמלצות לגבי הסיכונים והכדאיות של רכישת העסק</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold text-navy mb-6">
              מוכנים להתחיל?
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              העלו את הדוחות של העסק וקבלו תמונה ברורה לפני שאתם חותמים
            </p>
            <HeroActions className="justify-center mx-auto" />
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
} 