import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aura Life - Personal Productivity',
  description: 'Premium open-source personal productivity app with Linux OS aesthetic',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0D0D0F] text-[#F4F4F5] font-body">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
