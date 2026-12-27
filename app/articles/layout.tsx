import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'מאמרים | SmartRisk',
  description: 'מאמרים על קנייה ומכירה של עסקים, בדיקת נאותות וסיכונים.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
