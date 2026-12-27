import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'סיכונים נסתרים – מה שלא רואים בעין עלול להרוס עסקה | SmartRisk',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
