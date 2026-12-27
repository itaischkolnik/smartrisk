import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'אודות | SmartRisk',
  description: 'מי אנחנו ואיך SmartRisk עוזרת לבדוק עסק לפני שקונים אותו.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
