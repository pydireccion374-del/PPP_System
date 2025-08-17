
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 120.51 120.6"
              className="h-20 w-20 text-primary fill-current dark:text-white"
            >
              <path d="M60.25,36.08a8.22,8.22,0,1,1,8.21-8.22,8.22,8.22,0,0,1-8.21,8.22Zm0-15.14a6.92,6.92,0,1,0,6.91,6.92,6.92,6.92,0,0,0-6.91-6.92Z" />
              <path d="M86.52,87.13l3.4-17.59L80.68,47.81,70.34,37s-.66-.53-.6-.5c16.57,7.2,29,26.75,31,50.42,0,0,0,.14,0,.14Zm-5.28,0-18.19-.07V37.5a3,3,0,0,1,.23.19c10.68,9.19,18,27.55,18,48.7,0,.25,0,.77,0,.77m19.48-.07-14.16,0s0-1.68-.07-2.62A74.15,74.15,0,0,0,86,75.8,73.81,73.81,0,0,0,74.81,42.86a38.61,38.61,0,0,0-5-6.27l-.07-.08s1.38.83,2.16,1.32c1.13.73,2.26,1.47,3.32,2.22A68.55,68.55,0,0,1,84,47.6c.17.17.77.79,1.43,1.52s1.37,1.57,1.9,2.2A57.23,57.23,0,0,1,93.4,60.2a50.57,50.57,0,0,1,2.67,5.64,68.68,68.68,0,0,1,4.61,20.59s0,.66,0,.66m0-.66h0m7.08-1.8-7-28.36L86.06,40.56s-4.35-3.09-6.83-4.78a18.68,18.68,0,0,0-1.74-1.06l.08,0A58.73,58.73,0,0,1,114.24,87v.07Zm-1.68,2.47s-.51-5.75-1.54-10.87a63.29,63.29,0,0,0-2.43-8.67,65.27,65.27,0,0,0-3.37-8.26C96,53.91,93.19,48.85,88.15,43.53a56.08,56.08,0,0,0-5.28-5c-1.34-1.11-2.52-2-3.39-2.58.51.3,1.15.68,2,1.14,1.49.86,3.27,1.92,5.17,3.2.86.57,1.65,1.19,2.54,1.85.19.15,2.88,2.23,5.52,4.73a66.12,66.12,0,0,1,5.71,6.25,64.52,64.52,0,0,1,7.15,11.15,62.57,62.57,0,0,1,5.11,14.26c.74,3.3,1.31,8.6,1.31,8.6Zm-5.36,0-14.16,0s0-1.68-.07-2.62A74.15,74.15,0,0,0,86,75.8,73.81,73.81,0,0,0,74.81,42.86a38.61,38.61,0,0,0-5-6.27l-.07-.08s1.38.83,2.16,1.32c1.13.73,2.26,1.47,3.32,2.22A68.55,68.55,0,0,1,84,47.6c.17.17.77.79,1.43,1.52s1.37,1.57,1.9,2.2A57.23,57.23,0,0,1,93.4,60.2a50.57,50.57,0,0,1,2.67,5.64,68.68,68.68,0,0,1,4.61,20.59s0,.66,0,.66m0-.66h0M50.27,37,39.93,47.83,30.69,69.56l3.4,17.6L19.82,87.1l0-.13c2.07-23.68,14.46-43.23,31-50.44a6.88,6.88,0,0,1-.6.5M39.37,87.19v-.78c0-21.15,7.28-39.51,18-48.71l.23-.19V87.12Zm-19.44-.72h0M50.84,36.6a38,38,0,0,0-5,6.27,74,74,0,0,0-11.19,33,74.74,74.74,0,0,0-.49,8.7c0,1-.07,2.63-.07,2.63l-14.17,0s0-.58,0-.64h0a68.8,68.8,0,0,1,4.62-20.6,52.32,52.32,0,0,1,2.66-5.64,58,58,0,0,1,6.13-8.88c.52-.63,1.24-1.48,1.9-2.21s1.25-1.34,1.43-1.52a68.55,68.55,0,0,1,8.76-7.55c1.06-.75,2.19-1.49,3.32-2.21.77-.5,2.15-1.33,2.15-1.33Zm-9.45-.81c-2.49,1.69-6.84,4.78-6.84,4.78L19.86,56.29,12.39,87.13l-6,0v-.06A58.73,58.73,0,0,1,43,34.76l.08,0a19.43,19.43,0,0,0-1.73,1.06m-8.92,7.75c-5,5.33-7.85,10.38-10.59,15.78a65.45,65.45,0,0,0-3.38,8.26,67.17,67.17,0,0,0-2.43,8.67c-1,5.13-1.54,10.87-1.54,10.87H6.67s.56-5.3,1.31-8.6a61.87,61.87,0,0,1,5.1-14.26,64.86,64.86,0,0,1,7.16-11.16A66,66,0,0,1,26,46.85c2.64-2.5,5.33-4.58,5.52-4.72.89-.67,1.68-1.28,2.53-1.86,1.91-1.28,3.69-2.33,5.18-3.19.8-.46,1.45-.84,2-1.15-.86.6-2,1.48-3.39,2.59a57.17,57.17,0,0,0-5.27,5M19.93,86.47h0M50.84,36.6a38,38,0,0,0-5,6.27,74,74,0,0,0-11.19,33,74.74,74.74,0,0,0-.49,8.7c0,1-.07,2.63-.07,2.63l-14.17,0s0-.58,0-.64h0a68.8,68.8,0,0,1,4.62-20.6,52.32,52.32,0,0,1,2.66-5.64,58,58,0,0,1,6.13-8.88c.52-.63,1.24-1.48,1.9-2.21s1.25-1.34,1.43-1.52a68.55,68.55,0,0,1,8.76-7.55c1.06-.75,2.19-1.49,3.32-2.21.77-.5,2.15-1.33,2.15-1.33ZM70.87,17H49.63a.36.36,0,0,1-.35-.36v-.81a.35.35,0,0,1,.35-.35H70.87a.35.35,0,0,1,.36.35v.81a.36.36,0,0,1-.36.36m0,16H49.63a.36.36,0,0,1-.35-.36V31.9a.36.36,0,0,1,.35-.36H70.87a.36.36,0,0,1,.36.36v.81a.36.36,0,0,1-.36.36M117,92.8H3.58a.36.36,0,0,1-.36-.35v-1a.36.36,0,0,1,.36-.35H117a.35.35,0,0,1,.35.35v1a.35.35,0,0,1-.35.35M58.28,4.34H58a.08.08,0,0,1-.08-.08V3.44A.08.08,0,0,1,58,3.36h.33a.08.08,0,0,1,.07.08v.82a.08.08,0,0,1-.07.08m4.3,0h-.33a.09.09,0,0,1-.08-.08V3.44a.09.09,0,0,1,.08-.08h.33a.08.08,0,0,1,.07.08v.82a.08.08,0,0,1-.07.08m-4.71-.09h4.78v.26H57.87Zm2.59-3.18h-.38A.09.09,0,0,1,60,1V.1a.09.09,0,0,1,.1-.1h.38a.09.09,0,0,1,.1.1V1a.09.09,0,0,1-.1.1m-.33,5.55V1.07h.29V6.62Zm-8.07,7.84v0a8.22,8.22,0,1,1,16.43,0v.07ZM70.58,17H49.94a.63.63,0,0,1-.63-.63v-.18a.63.63,0,0,1,.63-.63H70.58a.64.64,0,0,1,.64.63v.18a.64.64,0,0,1-.64.63m0,16.1H49.94a.64.64,0,0,1-.63-.64v-.17a.64.64,0,0,1,.63-.64H70.58a.64.64,0,0,1,.64.64v.17a.64.64,0,0,1-.64.64m-9.27-2.81H59.24a.63.63,0,0,1-.63-.63v-11a.63.63,0,0,1,.63-.63h2.07a.64.64,0,0,1,.64.63V29.61a.64.64,0,0,1-.64.63m5.37,0H64.62a.63.63,0,0,1-.64-.63v-11a.63.63,0,0,1,.64-.63h2.06a.63.63,0,0,1,.64.63V29.61a.63.63,0,0,1-.64.63m-10.77,0H53.84a.64.64,0,0,1-.64-.63v-11a.64.64,0,0,1,.64-.63h2.07a.64.64,0,0,1,.64.63V29.61a.64.64,0,0,1-.64.63m24.91,61.6V89.33a.54.54,0,0,1,.53-.54h5a.54.54,0,0,1,.53.54v2.33Zm5.44,8.94H81.45a.64.64,0,0,1-.63-.64V95.33a.63.63,0,0,1,.63-.63h4.81a.64.64,0,0,1,.64.63v4.81a.64.64,0,0,1-.64.64m14-8.94V89.33a.54.54,0,0,1,.54-.54h5a.53.53,0,0,1,.53.54v2.33Zm5.44,8.94h-4.8a.64.64,0,0,1-.64-.64V95.33a.63.63,0,0,1,.64-.63h4.8a.63.63,0,0,1,.64.63v4.81a.64.64,0,0,1-.64.64m-72-9.13V89.32a.54.54,0,0,1,.54-.54h5a.54.54,0,0,1,.54.54v2.51Zm5.45,9.12H34.32a.63.63,0,0,1-.63-.63V95.33a.63.63,0,0,1,.63-.64h4.81a.64.64,0,0,1,.64.64v4.81a.64.64,0,0,1-.64.63M14.24,91.65V89.32a.54.54,0,0,1,.54-.54h5a.54.54,0,0,1,.54.54v2.51Zm5.45,9.12h-4.8a.63.63,0,0,1-.64-.63V95.33a.63.63,0,0,1,.64-.64h4.8a.63.63,0,0,1,.64.64v4.81a.63.63,0,0,1-.64.63m37.56-9.12V89.32a.53.53,0,0,1,.53-.54h5a.54.54,0,0,1,.53.54v2.51Zm5.45,9.12H57.89a.63.63,0,0,1-.64-.63V95.33a.63.63,0,0,1,.64-.64H62.7a.63.63,0,0,1,.63.64v4.81a.63.63,0,0,1-.63.63m54.05-8H3.87a.64.64,0,0,1-.64-.64v-.38a.64.64,0,0,1,.64-.63H116.75a.63.63,0,0,1,.64.63v.38a.63.63,0,0,1-.64.64m0,13.36H3.86a.64.64,0,0,1-.64-.64v-2.67a.64.64,0,0,1,.64-.63H116.75a.63.63,0,0,1,.64.63v2.67a.64.64,0,0,1-.64.64" />
            </svg>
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
