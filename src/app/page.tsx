"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/context/language-context';
import LanguageToggle from '@/components/language-toggle';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import AgriSenseAIIcon from '@/components/agrisense-ai-icon';
import { useUser } from '@/firebase';

export default function LandingPage() {
  const { t, language } = useLanguage();
  const { user, isUserLoading } = useUser();
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-farmer-3');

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
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className={`text-center md:text-left ${language === 'ur' ? 'md:order-2' : ''}`}>
              <h2 className="text-4xl lg:text-5xl font-bold font-headline text-foreground mb-4 leading-tight">
                {t('heroTitle')}
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                {t('heroSubtitle')}
              </p>
              <div className="flex gap-4 justify-center md:justify-start">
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
            <div className={`flex justify-center ${language === 'ur' ? 'md:order-1' : ''}`}>
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={500}
                  height={500}
                  className="rounded-lg shadow-2xl object-cover"
                  data-ai-hint={heroImage.imageHint}
                  priority
                />
              )}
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
