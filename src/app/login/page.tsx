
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
import { LogIn } from 'lucide-react';
import { auth, microsoftProvider, googleProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { MinistryLogo } from '@/components/ministry-logo';
import { Separator } from '@/components/ui/separator';
import type { User } from '@/lib/types';
import type { User as FirebaseUser } from 'firebase/auth';

type AuthMode = 'login' | 'register';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const checkAndCreateUser = async (firebaseUser: FirebaseUser) => {
    if (!firebaseUser.email) return;

    const userDocRef = doc(db, 'users', firebaseUser.email);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      const newUser: User = {
        name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
        avatarUrl: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.displayName || firebaseUser.email.charAt(0)}&background=random`,
        email: firebaseUser.email,
        role: 'user', 
      };
      await setDoc(userDocRef, newUser);
    }
  };


  const handleSocialSignIn = async (provider: 'google' | 'microsoft') => {
    setError(null);
    setIsLoading(true);
    const authProvider = provider === 'google' ? googleProvider : microsoftProvider;
    try {
      const result = await signInWithPopup(auth, authProvider);
      await checkAndCreateUser(result.user);
      router.push('/requests');
    } catch (error: any) {
      console.error(error);
      setError(error.message);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    try {
        if (authMode === 'login') {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/requests');
        } else { // Register mode
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await checkAndCreateUser(userCredential.user);
            setAuthMode('login');
            setError('¡Cuenta creada! Ahora puede iniciar sesión.');
        }
    } catch (error: any) {
        console.error(error);
        switch (error.code) {
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
              setError('Correo electrónico o contraseña incorrectos.');
              break;
            case 'auth/email-already-in-use':
              setError('Este correo electrónico ya está registrado.');
              break;
            case 'auth/weak-password':
              setError('La contraseña debe tener al menos 6 caracteres.');
              break;
            case 'auth/invalid-email':
              setError('El formato del correo electrónico no es válido.');
              break;
            default:
              setError('Ocurrió un error. Por favor, inténtelo de nuevo.');
              break;
        }
    } finally {
        setIsLoading(false);
    }
  };

  const handleAdminLogin = async () => {
      setError(null);
      setIsLoading(true);
      try {
          await signInWithEmailAndPassword(auth, 'eurys.paredes@cultura.gob.do', 'password123');
          router.push('/requests');
      } catch (error: any) {
          if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
              try {
                  // Attempt to create the Firebase Auth user first
                  const userCredential = await createUserWithEmailAndPassword(auth, 'eurys.paredes@cultura.gob.do', 'password123');
                  
                  // Now, ensure the Firestore document exists and has the admin role.
                  // The seed script should have already created this user, but this makes it robust.
                  const userDocRef = doc(db, 'users', 'eurys.paredes@cultura.gob.do');
                  const userDoc = await getDoc(userDocRef);

                  if (userDoc.exists()) {
                      // If user exists (from seed), just ensure role is admin
                      await setDoc(userDocRef, { role: 'admin' }, { merge: true });
                  } else {
                      // If user for some reason doesn't exist in Firestore, create it
                      await checkAndCreateUser(userCredential.user);
                      await setDoc(userDocRef, { role: 'admin' }, { merge: true });
                  }
                  
                  // Now that the user is created and configured, sign in again and redirect.
                  await signInWithEmailAndPassword(auth, 'eurys.paredes@cultura.gob.do', 'password123');
                  router.push('/requests');

              } catch(e: any) {
                  // This inner catch handles failures during the creation/setup process.
                  if (e.code === 'auth/email-already-in-use') {
                    // This is an expected race condition if another process created it. Just sign in.
                     try {
                        await signInWithEmailAndPassword(auth, 'eurys.paredes@cultura.gob.do', 'password123');
                        router.push('/requests');
                     } catch (signInError) {
                        setError('No se pudo iniciar sesión como administrador.');
                     }
                  } else {
                     setError('No se pudo crear el usuario administrador de demostración.');
                  }
              }
          } else {
              setError('No se pudo iniciar sesión como administrador.');
              console.error(error);
          }
      } finally {
          setIsLoading(false);
      }
  }

  const toggleAuthMode = () => {
    setAuthMode(prev => prev === 'login' ? 'register' : 'login');
    setError(null);
  }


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
          <CardTitle>{authMode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}</CardTitle>
          <CardDescription>
            {authMode === 'login' ? 'Acceda a su cuenta para continuar' : 'Cree una nueva cuenta para empezar'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input 
                      id="email" 
                      type="email" 
                      placeholder="su-correo@ejemplo.com" 
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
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
                      disabled={isLoading}
                  />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Procesando...' : (authMode === 'login' ? 'Iniciar Sesión' : 'Registrar Cuenta')}
              </Button>
          </form>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">O continuar con</span>
            </div>
          </div>
           <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('google')} disabled={isLoading}>
                 <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"/><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.64-3.657-11.303-8.625l-6.571 4.819C9.655 39.108 16.27 44 24 44z"/><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C43.021 36.241 44 34 44 31.33c0-3.333-1-6.5-2.5-9.131c-.389-1.267-.611-2.45-.611-3.669z"/></svg>
                  Google
              </Button>
              <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('microsoft')} disabled={isLoading}>
                  <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" d="m1.5 1.5h8v8h-8zm10 0h8v8h-8zm-10 10h8v8h-8zm10 0h8v8h-8z"/></svg>
                  Microsoft
              </Button>
            </div>
            {error && (
              <Alert variant={error.startsWith('¡Cuenta creada!') ? 'default' : 'destructive'} className="mt-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{error.startsWith('¡Cuenta creada!') ? 'Aviso' : 'Error de Autenticación'}</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
        </CardContent>
        <CardFooter className="flex-col gap-4 text-center">
          <p className="text-sm text-muted-foreground">
            {authMode === 'login' ? '¿No tiene una cuenta?' : '¿Ya tiene una cuenta?'}
            <Button variant="link" onClick={toggleAuthMode} className="pl-1">
              {authMode === 'login' ? 'Regístrese' : 'Inicie sesión'}
            </Button>
          </p>
           <Separator />
            <Button variant="secondary" className="w-full mt-2" onClick={handleAdminLogin} disabled={isLoading}>
                Entrar como Administrador (Demo)
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

    
