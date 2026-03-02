import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
    title: 'Subramp | Reddit Revenue Agent',
    description: 'Compliance-first growth operating system for Reddit',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`dark ${inter.variable}`}>
            <body className="min-h-screen bg-background font-sans">{children}</body>
        </html>
    );
}
