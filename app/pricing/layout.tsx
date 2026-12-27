import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'תמחור | SmartRisk',
  description: 'מסלולי SmartRisk: דוח נתונים בחינם, בדיקה חד פעמית או מנוי שנתי.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
