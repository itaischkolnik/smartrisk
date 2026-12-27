import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'הרשמה | SmartRisk',
  description: 'פתחו חשבון חינם ב-SmartRisk.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
