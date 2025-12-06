"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/context/language-context";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts";
import { Bell, Siren } from "lucide-react";
import { Button } from "@/components/ui/button";

const healthData = [
  { month: "Jan", health: 88 }, { month: "Feb", health: 92 },
  { month: "Mar", health: 95 }, { month: "Apr", health: 85 },
  { month: "May", health: 89 }, { month: "Jun", health: 93 },
];

const irrigationData = [
  { date: "Jun 1", amount: 30 }, { date: "Jun 8", amount: 45 },
  { date: "Jun 15", amount: 40 }, { date: "Jun 22", amount: 50 },
];

const pastAnalyses = [
  { id: 1, crop: "Wheat", disease: "Rust", date: "May 20, 2024", status: "🔴" },
  { id: 2, crop: "Cotton", disease: "N/A", date: "May 15, 2024", status: "🟢" },
  { id: 3, crop: "Wheat", disease: "Powdery Mildew", date: "Apr 28, 2024", status: "🟡" },
];

const chartConfig = {
  health: { label: "Health", color: "var(--color-chart-1)" },
  amount: { label: "Amount (mm)", color: "var(--color-chart-2)" },
} satisfies ChartConfig;

export default function DashboardPage() {
  const { t } = useLanguage();

  return (
    <Tabs defaultValue="my-crops" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="my-crops">{t('myCrops')}</TabsTrigger>
        <TabsTrigger value="weather-alerts">{t('weatherAlerts')}</TabsTrigger>
        <TabsTrigger value="past-analyses">{t('pastAnalyses')}</TabsTrigger>
      </TabsList>
      <TabsContent value="my-crops">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
                <CardHeader>
                    <CardTitle>{t('cropHealthTrends')}</CardTitle>
                    <CardDescription>Last 6 months health score.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart accessibilityLayer data={healthData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="health" fill="var(--color-health)" radius={4} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>{t('irrigationLogs')}</CardTitle>
                    <CardDescription>Recent watering history.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart accessibilityLayer data={irrigationData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="date" tickLine={false} tickMargin={10} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>
      </TabsContent>
      <TabsContent value="weather-alerts">
        <Card>
            <CardHeader>
                <CardTitle>{t('pestWarnings')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-start gap-4 p-4 rounded-lg border bg-card">
                    <div className="p-2 bg-destructive/10 rounded-full">
                        <Siren className="h-6 w-6 text-destructive" />
                    </div>
                    <div>
                        <p className="font-semibold">High Alert: Locust Swarm</p>
                        <p className="text-sm text-muted-foreground">A locust swarm has been reported 50km from your location. Take preventive measures immediately.</p>
                        <p className="text-xs text-muted-foreground mt-2">2 hours ago</p>
                    </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-lg border bg-card">
                    <div className="p-2 bg-accent/10 rounded-full">
                        <Bell className="h-6 w-6 text-accent-foreground" />
                    </div>
                    <div>
                        <p className="font-semibold">Weather Update: Heavy Rainfall Expected</p>
                        <p className="text-sm text-muted-foreground">Expect heavy rainfall in the next 48 hours. Adjust irrigation schedules accordingly.</p>
                        <p className="text-xs text-muted-foreground mt-2">1 day ago</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="past-analyses">
        <Card>
            <CardHeader>
                <CardTitle>{t('pastAnalyses')}</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-2">
                    {pastAnalyses.map(analysis => (
                        <li key={analysis.id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-4">
                                <span className="text-2xl">{analysis.status}</span>
                                <div>
                                    <p className="font-semibold">{analysis.crop} - {analysis.disease}</p>
                                    <p className="text-sm text-muted-foreground">{analysis.date}</p>
                                </div>
                            </div>
                            <Button variant="outline" size="sm">View</Button>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
