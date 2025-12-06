"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Droplets, Sun, Thermometer, Wind, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';


const formSchema = z.object({
  cropType: z.string().min(1, 'Crop type is required'),
  soilType: z.string().min(1, 'Soil type is required'),
  areaSize: z.coerce.number().min(0.1, 'Area size must be positive'),
});

type IrrigationFormValues = z.infer<typeof formSchema>;

// Static placeholder weather data
const placeholderWeather = {
    temperature: 32,
    condition: 'Partly Cloudy',
    humidity: 55,
    windSpeed: 10,
    rainfallChance: 15,
};

export default function IrrigationPage() {
  const { t } = useLanguage();
  const [plan, setPlan] = useState<{ nextWatering: string; amount: number } | null>(null);
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  
  const { data: farmerData, isLoading: isDataLoading } = useDoc<any>(userDocRef);

  const form = useForm<IrrigationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { cropType: '', soilType: '', areaSize: 1 },
  });

  function onSubmit(data: IrrigationFormValues) {
    // Mock plan generation logic
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 5);
    setPlan({
      nextWatering: nextDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      amount: data.areaSize * 25, // e.g., 25mm per acre
    });
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t('irrigationScheduler')}</CardTitle>
          <CardDescription>Get a personalized irrigation plan for your crops.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="cropType">{t('cropType')}</Label>
              <Controller
                name="cropType"
                control={form.control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a crop" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wheat">Wheat</SelectItem>
                      <SelectItem value="cotton">Cotton</SelectItem>
                      <SelectItem value="rice">Rice</SelectItem>
                      <SelectItem value="sugarcane">Sugarcane</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.cropType && <p className="text-sm text-destructive mt-1">{form.formState.errors.cropType.message}</p>}
            </div>
            <div>
              <Label htmlFor="soilType">{t('soilType')}</Label>
              <Controller
                name="soilType"
                control={form.control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select soil type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="loam">Loam</SelectItem>
                      <SelectItem value="clay">Clay</SelectItem>
                      <SelectItem value="sandy">Sandy</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
               {form.formState.errors.soilType && <p className="text-sm text-destructive mt-1">{form.formState.errors.soilType.message}</p>}
            </div>
            <div>
              <Label htmlFor="areaSize">{t('areaSize')}</Label>
              <Input id="areaSize" type="number" step="0.1" {...form.register('areaSize')} />
              {form.formState.errors.areaSize && <p className="text-sm text-destructive mt-1">{form.formState.errors.areaSize.message}</p>}
            </div>
            <Button type="submit" className="w-full">{t('getPlan')}</Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-8">
        {plan && (
          <Card className="bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle>{t('personalizedPlan')}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-lg">{t('nextWatering')}</p>
              <p className="text-4xl font-bold">{plan.nextWatering}</p>
              <p className="mt-4 text-lg">Recommended Amount: {plan.amount} mm</p>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader>
            <CardTitle>{t('weatherWidget')}</CardTitle>
            {isDataLoading ? (
                 <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <CardDescription>{farmerData?.location || 'Faisalabad, Pakistan'}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 p-4 rounded-lg bg-muted/50">
                <Sun className="w-8 h-8 text-yellow-500" />
                <div>
                    <p className="font-semibold text-2xl">{placeholderWeather.temperature}°C</p>
                    <p className="text-sm text-muted-foreground">{placeholderWeather.condition}</p>
                </div>
                </div>
                <div className="flex items-center gap-2 p-4 rounded-lg bg-muted/50">
                <Droplets className="w-8 h-8 text-blue-500" />
                <div>
                    <p className="font-semibold text-2xl">{placeholderWeather.rainfallChance}%</p>
                    <p className="text-sm text-muted-foreground">{t('rainfall')}</p>
                </div>
                </div>
                <div className="flex items-center gap-2 p-4 rounded-lg bg-muted/50">
                <Thermometer className="w-8 h-8 text-orange-500" />
                <div>
                    <p className="font-semibold text-2xl">{placeholderWeather.humidity}%</p>
                    <p className="text-sm text-muted-foreground">Humidity</p>
                </div>
                </div>
                <div className="flex items-center gap-2 p-4 rounded-lg bg-muted/50">
                <Wind className="w-8 h-8 text-gray-500" />
                <div>
                    <p className="font-semibold text-2xl">{placeholderWeather.windSpeed} km/h</p>
                    <p className="text-sm text-muted-foreground">Wind</p>
                </div>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
