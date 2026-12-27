import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'התחברות | SmartRisk',
  description: 'כניסה לחשבון SmartRisk.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
