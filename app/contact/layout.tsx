import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'צור קשר | SmartRisk',
  description: 'דברו איתנו על בדיקת עסק לפני רכישה.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
