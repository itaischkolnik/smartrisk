import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'שאלות נפוצות | SmartRisk',
  description: 'תשובות לשאלות הנפוצות על בדיקת עסק ב-SmartRisk.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
