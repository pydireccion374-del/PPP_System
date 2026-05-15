import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppLayout } from '@/components/app-layout';
import { ThemeProvider } from '@/components/theme-provider';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'SistemPre',
  description: 'Sistema de solicitud y seguimiento de presupuesto',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
      </head>
      <body className="font-body bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <AppLayout>{children}</AppLayout>
          </Suspense>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
