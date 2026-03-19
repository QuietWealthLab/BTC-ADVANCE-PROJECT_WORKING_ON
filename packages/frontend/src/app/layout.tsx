import type { Metadata } from 'next';
import { ReactNode } from 'react';
import './styles/globals.css';

export const metadata: Metadata = {
  title: 'BTC Trading Dashboard',
  description: 'AI-powered Bitcoin trading system',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
