// src/app/layout.js
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import CommandPalette from '@/components/CommandPalette';
import AppShell from '@/components/AppShell';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains-mono',
});

export const metadata = {
  title: 'IT Škola | Interaktivna platforma za učenje programiranja',
  description: 'Moderna interaktivna platforma za učenje Java OOP-a, SQL baza podataka i modernog veb razvoja uz ugrađenu laboratoriju koda.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="sr"
      className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 antialiased min-h-screen flex flex-col transition-colors duration-200 selection:bg-indigo-500/20 selection:text-indigo-700 dark:selection:text-indigo-300">
        <ThemeProvider>
          <CommandPalette />
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
