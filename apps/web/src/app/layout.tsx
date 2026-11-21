import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'School OS — DEMO SCHOOL Portal',
  description: 'Enterprise Dual-Campus School Information & Operations System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr">
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
