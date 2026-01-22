'use client';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Shield } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Turnstile from '@/components/ui/turnstile';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form';

const formSchema = z.object({
  email: z.string().email({ message: 'Must enter valid email address' }),
});

interface LoginProps {
  initialEmail?: string;
}

const Login = ({ initialEmail = '' }: LoginProps) => {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: initialEmail,
    },
  });

  useEffect(() => {
    setIsMounted(true);
    
    // If initial email is provided, pre-fill the form
    if (initialEmail) {
      form.setValue('email', initialEmail);
    }
  }, [initialEmail, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setError('');

    if (!turnstileToken) {
      setError('Please complete the security verification');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/v1/neet-signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: values.email,
          turnstileToken,
        }),
      });

      const data = await response.json();

      if (response.status === 400) {
        setError(data.message || 'Invalid credentials');
        return;
      }

      if (response.status === 404) {
        setError(data.message || 'Registration data not found. Please register again.');
        return;
      }

      if (!response.ok) {
        setError(data.message || 'Something went wrong');
        return;
      }

      // Handle different response scenarios
      if (response.status === 200) {
        // User found in registration, redirect to dashboard
        router.replace('/portal/dashboard');
      } else if (response.status === 201) {
        // User not found, redirect to registration form with prefilled email
        router.replace(`/form?email=${encodeURIComponent(values.email)}`);
      }
    } catch {
      setError('Failed to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Login / Register
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="your.email@example.com"
                      className="bg-white"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Turnstile Security Verification */}
            {isMounted && (
              <div className="space-y-2">
                <FormLabel>Security Verification</FormLabel>
                <Turnstile 
                  onSuccess={setTurnstileToken}
                  onError={() => setError('Security verification failed. Please try again.')}
                  onExpire={() => {
                    setTurnstileToken('');
                    setError('Security verification expired. Please complete it again.');
                  }}
                />
              </div>
            )}

            <Button
              variant="trident"
              type="submit"
              className="w-full"
              disabled={isLoading || !turnstileToken}
            >
              {isLoading ? 'Processing...' : 'Continue'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default Login;
export type { LoginProps };
