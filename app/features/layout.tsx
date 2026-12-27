import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'תכונות | SmartRisk',
  description: 'הכלים של SmartRisk לניתוח דוחות כספיים, רווחיות וסיכונים לפני רכישת עסק.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
