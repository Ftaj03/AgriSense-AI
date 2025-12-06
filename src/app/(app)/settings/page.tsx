"use client";

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/context/language-context';
import { Wifi, WifiOff, HardDrive, Database, Save, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';


const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  location: z.string().optional(),
  cultivatedCrops: z.string().optional(),
});

type FarmerProfileForm = z.infer<typeof formSchema>;

export default function SettingsPage() {
  const { t } = useLanguage();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  
  const { data: farmerData, isLoading: isDataLoading } = useDoc<any>(userDocRef);

  const form = useForm<FarmerProfileForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', location: '', cultivatedCrops: '' },
  });

  useEffect(() => {
    if (farmerData) {
      form.reset({
        name: farmerData.name || '',
        location: farmerData.location || '',
        cultivatedCrops: Array.isArray(farmerData.cultivatedCrops)
          ? farmerData.cultivatedCrops.join(', ')
          : '',
      });
    }
  }, [farmerData, form]);

  const onSubmit = (data: FarmerProfileForm) => {
    if (!userDocRef) return;
    
    const profileData = {
        id: user!.uid,
        name: data.name,
        location: data.location,
        email: user!.email,
        cultivatedCrops: data.cultivatedCrops ? data.cultivatedCrops.split(',').map(s => s.trim()) : [],
    };

    setDocumentNonBlocking(userDocRef, profileData, { merge: true });

    toast({
      title: "Profile Saved",
      description: "Your information has been updated.",
    });
  };
  
  const isLoading = isUserLoading || isDataLoading;

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('profile')}</CardTitle>
            <CardDescription>Manage your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
                <div className="flex justify-center items-center h-48">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="name">{t('farmerName')}</Label>
                <Input id="name" {...form.register('name')} />
                 {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                <Label htmlFor="location">{t('location')}</Label>
                <Input id="location" {...form.register('location')} />
                </div>
                <div className="space-y-2">
                <Label htmlFor="crops">{t('mainCrops')}</Label>
                <Input id="crops" placeholder='e.g. Wheat, Cotton' {...form.register('cultivatedCrops')} />
                </div>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  {t('saveChanges')}
                </Button>
            </form>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>{t('syncStatus')}</CardTitle>
            <CardDescription>Application data and connectivity status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOnline ? <Wifi className="h-5 w-5 text-primary" /> : <WifiOff className="h-5 w-5 text-destructive" />}
                <span className="font-medium">{isOnline ? t('online') : t('offline')}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => {
                toast({ title: 'Syncing...', description: 'Your data is being synced with the cloud.' });
              }}>Sync Now</Button>
            </div>
            <Separator />
            <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <HardDrive className="h-4 w-4" />
                        <span>{t('cacheManagement')}</span>
                    </div>
                    <span>12.5 MB</span>
                </div>
                 <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Database className="h-4 w-4" />
                        <span>{t('dataUsage')} (monthly)</span>
                    </div>
                    <span>45.2 MB</span>
                </div>
            </div>
             <Button variant="destructive" className="w-full" onClick={() => {
                toast({ variant: 'destructive', title: 'Cache Cleared', description: 'Local application data has been removed.' });
             }}>Clear Cache</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
