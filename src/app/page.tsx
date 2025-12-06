"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/context/language-context';
import LanguageToggle from '@/components/language-toggle';
import AgriSenseAIIcon from '@/components/agrisense-ai-icon';
import { useUser } from '@/firebase';

export default function LandingPage() {
  const { t } = useLanguage();
  const { user, isUserLoading } = useUser();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
            <AgriSenseAIIcon className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary font-headline">
            {t('appName')}
            </h1>
        </Link>
        <div className="flex items-center gap-2">
            <LanguageToggle />
            {!isUserLoading && !user && (
                <Button asChild variant="outline">
                    <Link href="/login">{t('login')}</Link>
                </Button>
            )}
        </div>
      </header>

      <main className="flex-grow flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center">
            <div className={`text-center`}>
              <h2 className="text-4xl lg:text-5xl font-bold font-headline text-foreground mb-4 leading-tight">
                {t('heroTitle')}
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                {t('heroSubtitle')}
              </p>
              <div className="flex gap-4 justify-center">
                {isUserLoading ? (
                  <Button size="lg" className="rounded-full" disabled>...</Button>
                ) : user ? (
                  <Button asChild size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-shadow">
                    <Link href="/dashboard">{t('dashboard')}</Link>
                  </Button>
                ) : (
                  <Button asChild size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-shadow">
                    <Link href="/signup">{t('getStarted')}</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} {t('appName')}. {t('tagline')}.</p>
      </footer>
    </div>
  );
}
