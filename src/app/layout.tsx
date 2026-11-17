import type { Metadata } from 'next';
import { PT_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppLayout } from '@/components/app-layout';
import { ThemeProvider } from '@/components/theme-provider';
import { Suspense } from 'react';
import { getAreas, getCurrentUser, getProjects, getRequests } from '@/lib/data';

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SistemPre | Sistema de Presupuesto y POA',
  description: 'Sistema de solicitud, gestión y seguimiento presupuestario y de POA del Ministerio de Cultura.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [currentUser, areas, projects, requests] = await Promise.all([
    getCurrentUser(),
    getAreas(),
    getProjects(),
    getRequests(),
  ]);

  const sortedAreas = [...areas].sort((a, b) => a.name.localeCompare(b.name));
  const projectYears = Array.from(
    new Set(projects.map((p) => p.year).filter((y): y is number => y != null))
  ).sort((a, b) => b - a);

  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${ptSans.variable} ${jetbrainsMono.variable}`}
    >
      <head />
      <body className="font-body bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <AppLayout
              initialUser={currentUser}
              initialAreas={sortedAreas}
              initialProjectYears={projectYears}
              initialProjects={projects}
              initialRequests={requests}
            >
              {children}
            </AppLayout>
          </Suspense>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
