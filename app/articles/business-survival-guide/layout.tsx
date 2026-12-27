import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'מדריך הישרדות עסקית – איך לשרוד ולשגשג בתקופות קשות | SmartRisk',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
