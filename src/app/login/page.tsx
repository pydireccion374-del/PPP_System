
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

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
        <div className="flex flex-col items-center mb-8">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 120.51 120.6"
              className="h-28 w-28 text-primary fill-current"
            >
              <path d="M60.25,36.08a8.22,8.22,0,1,1,8.21-8.22,8.22,8.22,0,0,1-8.21,8.22Zm0-15.14a6.92,6.92,0,1,0,6.91,6.92,6.92,6.92,0,0,0-6.91-6.92Z" />
            </svg>
            <p className="font-artifex mt-4 text-2xl font-light text-foreground/80 tracking-widest">GOBIERNO DE LA</p>
            <p className="font-artifex text-3xl font-semibold text-foreground tracking-wider">REPÚBLICA DOMINICANA</p>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Iniciar Sesión</CardTitle>
          <CardDescription>Acceda a su cuenta para continuar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Form fields can be added here later */}
          <p className="text-sm text-center text-muted-foreground">
            Funcionalidad de formulario de inicio de sesión se añadirá en el futuro.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full">
            <Link href="/requests">
              <LogIn className="mr-2" />
              Continuar
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
