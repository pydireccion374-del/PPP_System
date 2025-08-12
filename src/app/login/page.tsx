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
import { Logo } from '@/components/logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <div className="absolute top-8">
            <Link href="/requests">
              <Logo />
            </Link>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline">Iniciar Sesión</CardTitle>
          <CardDescription>
            Ingrese al sistema para gestionar las solicitudes de presupuesto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* El formulario de login real iría aquí */}
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full">
            <Link href="/requests">
              <LogIn className="mr-2" /> Ingresar
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
