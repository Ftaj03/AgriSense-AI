"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Bar, CartesianGrid, Tooltip, LineChart, Line } from 'recharts';
import { AlertTriangle, CloudRain, LocateFixed, Syringe, Loader2, ServerCrash } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { format } from 'date-fns';

const cropHealthData = [
  { month: 'Jan', health: 85 },
  { month: 'Feb', health: 88 },
  { month: 'Mar', health: 90 },
  { month: 'Apr', health: 85 },
  { month: 'May', health: 82 },
  { month: 'Jun', health: 78 },
];

const irrigationData = [
  { date: 'Jun 1', amount: 30 },
  { date: 'Jun 8', amount: 25 },
  { date: 'Jun 15', amount: 28 },
  { date: 'Jun 22', amount: 32 },
  { date: 'Jun 29', amount: 20 },
];

const chartConfig = {
  health: {
    label: "Health",
    color: "hsl(var(--chart-1))",
  },
  irrigation: {
    label: "Irrigation",
    color: "hsl(var(--chart-2))",
  },
  disease: {
      label: "Disease"
  }
} satisfies ChartConfig


export default function DashboardPage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();

  const analysesQuery = useMemoFirebase(
    () => user ? query(collection(firestore, 'users', user.uid, 'cropAnalyses'), orderBy('analysisDate', 'desc'), limit(10)) : null,
    [firestore, user]
  );
  
  const { data: pastAnalyses, isLoading: analysesLoading, error: analysesError } = useCollection<any>(analysesQuery);
  const cropImage = PlaceHolderImages.find((p) => p.id === 'diseased-leaf');
  
  return (
    <div className="space-y-8">
      <Tabs defaultValue="my-crops">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-crops">{t('myCrops')}</TabsTrigger>
          <TabsTrigger value="weather-alerts">{t('weatherAlerts')}</TabsTrigger>
          <TabsTrigger value="past-analyses">{t('pastAnalyses')}</TabsTrigger>
        </TabsList>

        <TabsContent value="my-crops" className="mt-4">
          <div className="grid gap-8 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t('cropHealthTrends')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <BarChart data={cropHealthData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Bar dataKey="health" fill="var(--color-health)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t('irrigationLogs')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <LineChart data={irrigationData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickLine={false} tickMargin={10} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Line type="monotone" dataKey="amount" stroke="var(--color-irrigation)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="weather-alerts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('pestWarnings')}</CardTitle>
              <CardDescription>Pest warnings and important weather alerts for your region.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-destructive/10 border border-destructive/50">
                <AlertTriangle className="w-6 h-6 text-destructive flex-shrink-0" />
                <div>
                  <p className="font-semibold">Locust Swarm Warning</p>
                  <p className="text-sm text-muted-foreground">A large locust swarm has been reported 50km from your location. Take precautionary measures immediately.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/50">
                <CloudRain className="w-6 h-6 text-blue-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Heavy Rainfall Expected</p>
                  <p className="text-sm text-muted-foreground">Expect 30-50mm of rain in the next 48 hours. Ensure proper drainage for your fields.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past-analyses" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('pastAnalyses')}</CardTitle>
              <CardDescription>A log of your previous crop disease analyses.</CardDescription>
            </CardHeader>
            <CardContent>
               {analysesLoading && (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {analysesError && (
                <div className="flex flex-col items-center justify-center h-48 text-destructive">
                   <ServerCrash className="h-8 w-8 mb-2" />
                   <p>Could not load analyses.</p>
                </div>
              )}
              {!analysesLoading && !analysesError && pastAnalyses && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Crop</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Confidence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastAnalyses.map((analysis) => (
                      <TableRow key={analysis.id}>
                        <TableCell className="font-medium">
                           {cropImage && <img src={analysis.imageUrl === 'placeholder' ? cropImage.imageUrl : analysis.imageUrl} alt={analysis.disease} className="h-10 w-10 rounded-md object-cover" />}
                        </TableCell>
                        <TableCell>{analysis.disease}</TableCell>
                        <TableCell>{format(new Date(analysis.analysisDate), 'PPP')}</TableCell>
                        <TableCell>
                          <Badge variant={analysis.confidence > 0.8 ? 'default' : 'secondary'}>
                            {(analysis.confidence * 100).toFixed(0)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {!analysesLoading && pastAnalyses?.length === 0 && (
                <div className="text-center text-muted-foreground py-12">
                  <p>No past analyses found.</p>
                  <p className="text-sm">Go to the "Crop Diagnosis" page to analyze your first crop.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
