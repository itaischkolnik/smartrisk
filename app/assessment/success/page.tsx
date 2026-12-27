'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiCheckCircle } from 'react-icons/fi';
import { fileHref } from '../../utils/files';

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const assessmentId = searchParams.get('id');
  const [status, setStatus] = useState<'pending' | 'processing' | 'completed' | 'failed'>('processing');
  const [held, setHeld] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const started = useRef(false);

  // Start the analysis once, then poll for progress.
  useEffect(() => {
    if (!assessmentId || started.current) return;
    started.current = true;
    let stop = false;
    fetch(`/api/assessment/${assessmentId}/process`, { method: 'POST' }).catch(() => {});
    const tick = async () => {
      try {
        const r = await fetch(`/api/assessment/${assessmentId}/process`, { cache: 'no-store' });
        if (r.ok) {
          const d = await r.json();
          setStatus(d.status === 'pending' ? 'processing' : d.status);
          setHeld(!!d.held);
          setPdfUrl(d.pdfUrl || null);
          if (d.status === 'completed' || d.status === 'failed') return;
        }
      } catch {}
      if (!stop) setTimeout(tick, 4000);
    };
    setTimeout(tick, 3000);
    return () => { stop = true; };
  }, [assessmentId]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <FiCheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              השאלון נשלח בהצלחה!
            </h1>
            <p className="text-gray-600">
              תודה שמילאת את השאלון. המידע שלך נשלח בהצלחה למערכת שלנו.
            </p>
          </div>

          {assessmentId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-medium text-blue-700 mb-2">
                מספר הערכה
              </h2>
              <p className="text-blue-600 mb-4">
                מספר ההערכה שלך: <span className="font-bold">{assessmentId}</span>
              </p>
              <p className="text-gray-600">
                המידע שלך נשלח בהצלחה למערכת העיבוד שלנו יחד עם כל הקבצים שהעלית. 
                אנחנו נבדוק את הפרטים ונחזור אליך בהקדם.
              </p>
            </div>
          )}

          {assessmentId && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8 text-center">
              {status === 'processing' && (
                <p className="text-gray-700">מכינים את דוח הניתוח שלך... התהליך יכול לקחת כמה דקות, אפשר להמתין כאן או לחזור מאוחר יותר.</p>
              )}
              {status === 'completed' && pdfUrl && (
                <a href={fileHref(pdfUrl)} target="_blank" rel="noopener noreferrer" className="inline-block text-white font-bold px-6 py-3 rounded-lg" style={{ backgroundColor: '#16a34a' }}>
                  הורדת הדוח (PDF)
                </a>
              )}
              {status === 'completed' && held && (
                <p className="text-gray-700">הדוח הועבר לבדיקה של הצוות שלנו ויישלח אליך בקרוב.</p>
              )}
              {status === 'failed' && (
                <p className="text-red-600">אירעה שגיאה בהכנת הדוח. הצוות שלנו קיבל התראה ויטפל בכך.</p>
              )}
            </div>
          )}

          <div className="text-center">
            <p className="text-gray-600 mb-4">
              תקבל עדכון על התקדמות הבדיקה. בינתיים, תוכל לחזור ללוח הבקרה.
            </p>
            <Link
              href="/dashboard"
              style={{ backgroundColor: '#4285F4', border: '2px solid #4285F4' }}
              className="inline-block text-white font-bold px-6 py-3 rounded-lg hover:bg-[#3367d6] transition-colors duration-200"
            >
              חזרה ללוח הבקרה
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 