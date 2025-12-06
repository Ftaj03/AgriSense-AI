"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UploadCloud, FileCheck, Share2, Download, AlertCircle, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { diagnoseCropDisease, type DiagnoseCropDiseaseOutput } from '@/ai/flows/crop-disease-diagnosis';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function DiagnosePage() {
  const { t, language } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnoseCropDiseaseOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const saveAnalysis = async (diagnosisResult: DiagnoseCropDiseaseOutput, imageUrl: string) => {
    if (!user) return;
    try {
        const analysesCollection = collection(firestore, 'users', user.uid, 'cropAnalyses');
        
        // We use the non-blocking version so the UI updates immediately
        addDocumentNonBlocking(analysesCollection, {
            ...diagnosisResult,
            imageUrl: "placeholder", // In a real app we would upload the image to Cloud Storage and save the URL
            analysisDate: new Date().toISOString(),
        });

      toast({
        title: "Analysis Saved",
        description: "The diagnosis has been saved to your records.",
      });
    } catch (e) {
      console.error("Error saving analysis: ", e);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Could not save the analysis to your records.",
      });
    }
  };


  const handleAnalyze = async () => {
    if (!preview) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const diagnosisResult = await diagnoseCropDisease({
        photoDataUri: preview,
        language: language,
      });
      setResult(diagnosisResult);
      await saveAnalysis(diagnosisResult, preview);
    } catch (e) {
      setError('An error occurred during analysis. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const reportContent = `
      AgriSense AI - Crop Diagnosis Report
      ===================================
      Date: ${new Date().toLocaleString()}
      Language: ${language.toUpperCase()}

      Disease: ${result.disease}
      Confidence: ${(result.confidence * 100).toFixed(0)}%

      Advice:
      ${result.advice}
    `;
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agrisense-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (!result) return;
    const message = encodeURIComponent(
      `AgriSense AI Diagnosis:\nDisease: ${result.disease}\nConfidence: ${(result.confidence * 100).toFixed(0)}%\nAdvice: ${result.advice}`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };
  
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{t('cropDiagnosis')}</CardTitle>
          <CardDescription>{t('uploadInstruction')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <Label htmlFor="picture" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-accent/10">
              {preview ? (
                <Image src={preview} alt="Crop preview" width={400} height={300} className="object-contain h-full p-2" />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                  <p className="mb-2 text-sm text-center text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP</p>
                </div>
              )}
              <Input id="picture" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
            </Label>
          </div>
          {file && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileCheck className="w-4 h-4 text-primary" />
              <span>{file.name}</span>
            </div>
          )}
          <Button onClick={handleAnalyze} disabled={!file || isLoading} className="w-full">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? t('analyzing') : t('analyzeCrop')}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading && (
            <Card className="flex flex-col items-center justify-center h-96">
                <Loader2 className="w-12 h-12 mb-4 text-primary animate-spin" />
                <p className="text-muted-foreground">{t('analyzing')}</p>
            </Card>
        )}
        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        {result && (
          <Card>
            <CardHeader>
              <CardTitle>Analysis Result</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>{t('disease')}</Label>
                <p className="text-lg font-semibold">{result.disease}</p>
              </div>
              <div>
                <Label>{t('confidence')}</Label>
                <div className="flex items-center gap-2">
                  <Progress value={result.confidence * 100} className="w-full" />
                  <span className="font-semibold">
                    {(result.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <div>
                <Label>{t('advice')}</Label>
                <div className="p-3 mt-1 text-sm border rounded-md bg-muted/50 whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {result.advice}
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" className="w-full" onClick={handleDownloadReport}>
                  <Download className="mr-2 h-4 w-4" />
                  {t('downloadReport')}
                </Button>
                <Button variant="outline" className="w-full" onClick={handleShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  {t('shareOnWhatsApp')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
