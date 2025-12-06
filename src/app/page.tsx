"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/context/language-context';
import LanguageToggle from '@/components/language-toggle';
import AgriSenseAIIcon from '@/components/agrisense-ai-icon';
import { useUser } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Droplets, BotMessageSquare } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';


export default function LandingPage() {
  const { t } = useLanguage();
  const { user, isUserLoading } = useUser();
  const heroImage = PlaceHolderImages.find((p) => p.id === 'hero-farmer');

  const features = [
    {
      icon: Leaf,
      title: t('cropDiagnosis'),
      description: "Upload a photo to instantly identify crop diseases and get expert advice.",
    },
    {
      icon: Droplets,
      title: t('irrigationScheduler'),
      description: "Receive personalized watering schedules based on your crop, soil, and local weather.",
    },
    {
      icon: BotMessageSquare,
      title: t('aiChatAdvisor'),
      description: "Ask our AI assistant any farming-related question in English or Urdu.",
    }
  ];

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

      <main className="flex-grow">
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-2">
                <div className={`text-center lg:text-left`}>
                  <h2 className="text-4xl lg:text-5xl font-bold font-headline text-foreground mb-4 leading-tight">
                    {t('heroTitle')}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
                    {t('heroSubtitle')}
                  </p>
                  <div className="flex gap-4 justify-center lg:justify-start">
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
                 {heroImage && (
                  <div className="hidden lg:block">
                    <Image 
                      src={heroImage.imageUrl} 
                      alt={heroImage.description} 
                      width={600}
                      height={400}
                      data-ai-hint={heroImage.imageHint}
                      className="rounded-lg shadow-xl"
                      priority
                    />
                  </div>
                )}
            </div>
          </div>
        </section>

        <section className="py-20 bg-muted/50">
           <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                  <h3 className="text-3xl font-bold font-headline">Features</h3>
                  <p className="text-muted-foreground mt-2">Everything you need for smarter farming.</p>
              </div>
              <div className="grid gap-8 md:grid-cols-3">
                {features.map((feature, index) => (
                  <Card key={index} className="text-center">
                    <CardHeader>
                      <div className="mx-auto bg-primary/10 text-primary w-16 h-16 rounded-full flex items-center justify-center mb-4">
                        <feature.icon className="w-8 h-8" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
           </div>
        </section>

      </main>

      <footer className="py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} {t('appName')}. {t('tagline')}.</p>
      </footer>
    </div>
  );
}
