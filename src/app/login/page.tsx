
'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { auth, microsoftProvider, signInWithPopup, signInWithEmailAndPassword } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { MinistryLogo } from '@/components/ministry-logo';


export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);


  const handleMicrosoftSignIn = async () => {
    setError(null);
    try {
      const result = await signInWithPopup(auth, microsoftProvider);
      const user = result.user;
      console.log(user);
      router.push('/requests');
    } catch (error: any) {
      console.error(error);
      setError(error.message);
    }
  };
  
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/requests');
    } catch (error: any) {
      console.error(error);
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
          setError('Correo electrónico o contraseña incorrectos.');
          break;
        case 'auth/invalid-email':
          setError('El formato del correo electrónico no es válido.');
          break;
        default:
          setError('Ocurrió un error al iniciar sesión. Por favor, inténtelo de nuevo.');
          break;
      }
    }
  };


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
        <div className="flex flex-col items-center mb-6">
            <MinistryLogo className="h-20 w-20" />
            <p className="font-artifex text-[0.9rem] font-light text-primary dark:text-white tracking-widest">GOBIERNO DE LA</p>
            <p className="font-artifex text-[1.1rem] font-semibold text-primary dark:text-white tracking-[0.26rem]">REPÚBLICA DOMINICANA</p>
            <hr className="w-24 my-2 border-red-600 border-2" />
            <p className="font-artifex text-[1.1rem] font-semibold text-red-600 tracking-[0.26rem]">MINISTERIO DE CULTURA</p>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Iniciar Sesión</CardTitle>
          <CardDescription>Acceda a su cuenta para continuar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleMicrosoftSignIn}>
                <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" d="m1.5 1.5h8v8h-8zm10 0h8v8h-8zm-10 10h8v8h-8zm10 0h8v8h-8z"/></svg>
                Iniciar Sesión con Microsoft
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">O continuar con</span>
              </div>
            </div>
             <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Correo Electrónico</Label>
                    <Input 
                        id="email" 
                        type="email" 
                        placeholder="su-correo@ejemplo.com" 
                        required 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Contraseña</Label>
                    <Input 
                        id="password" 
                        type="password" 
                        required 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                {error && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Error de inicio de sesión</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                <Button type="submit" className="w-full">
                    Iniciar Sesión con Correo
                </Button>
            </form>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <Button asChild className="w-full" variant="secondary">
            <Link href="/requests">
              <LogIn className="mr-2" />
              Continuar sin iniciar sesión
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
