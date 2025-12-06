"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/context/language-context';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import AgriSenseAIIcon from '@/components/agrisense-ai-icon';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignUpFormValues = z.infer<typeof formSchema>;

export default function SignUpPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: SignUpFormValues) => {
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Create a user profile document in Firestore
      await setDoc(doc(firestore, "users", user.uid), {
        id: user.uid,
        name: data.name,
        email: user.email,
        location: '',
        cultivatedCrops: [],
      });
      
      toast({
        title: "Account Created!",
        description: "You have been successfully signed up.",
      });

      router.push('/dashboard');
    } catch (e: any) {
      console.error(e);
      let errorMessage = 'An unexpected error occurred. Please try again.';
      if (e.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use.';
      }
      setError(errorMessage);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/50">
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-6">
            <Link href="/" className="flex items-center gap-2 justify-center">
                <AgriSenseAIIcon className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold text-primary font-headline">
                {t('appName')}
                </h1>
            </Link>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t('createAccount')}</CardTitle>
            <CardDescription>{t('getStartedWithAgriSense')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
               {error && (
                  <Alert variant="destructive">
                    <AlertTitle>Sign-up Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              <div>
                <Label htmlFor="name">{t('farmerName')}</Label>
                <Input id="name" type="text" {...form.register('name')} />
                {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
              </div>
              <div>
                <Label htmlFor="email">{t('email')}</Label>
                <Input id="email" type="email" placeholder="m@example.com" {...form.register('email')} />
                {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
              </div>
              <div>
                <Label htmlFor="password">{t('password')}</Label>
                <Input id="password" type="password" {...form.register('password')} />
                {form.formState.errors.password && <p className="text-sm text-destructive mt-1">{form.formState.errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('signup')}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              {t('alreadyHaveAccount')}{' '}
              <Link href="/login" className="underline">
                {t('login')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
