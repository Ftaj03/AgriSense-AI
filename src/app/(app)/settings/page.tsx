"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/context/language-context';
import { Wifi, WifiOff, HardDrive, Database, Save } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { t } = useLanguage();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('profile')}</CardTitle>
            <CardDescription>Manage your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('farmerName')}</Label>
              <Input id="name" defaultValue="Ahmad Khan" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">{t('location')}</Label>
              <Input id="location" defaultValue="Faisalabad, Punjab" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="crops">{t('mainCrops')}</Label>
              <Input id="crops" defaultValue="Wheat, Cotton" />
            </div>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              {t('saveChanges')}
            </Button>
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
              <Button variant="outline" size="sm" disabled={!isOnline}>Sync Now</Button>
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
             <Button variant="destructive" className="w-full">Clear Cache</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
