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
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
        <div className="absolute top-8 flex flex-col items-center">
            <Link href="/requests">
                <div className="flex flex-col items-center justify-center p-2">
                    <img src="https://uxkit.digital.gob.do/images/gob-icon.svg" alt="Logo del Gobierno" className="h-16 w-16" />
                </div>
            </Link>
            <div className="flex flex-col items-center text-center p-2 pt-0">
                <div className="flex flex-col items-center text-center mt-2">
                    <span className="text-xs font-light tracking-wider text-foreground/90">GOBIERNO DE LA</span>
                    <span className="text-base font-bold tracking-wide text-foreground">REPÚBLICA DOMINICANA</span>
                    <hr className="w-20 my-2 border-t-2 border-red-600" />
                    <span className="text-base font-bold text-red-600 tracking-wide">MINISTERIO DE</span>
                    <span className="text-base font-bold text-red-600 tracking-wide">CULTURA</span>
                </div>
                <p className="text-sm text-foreground/80 mt-4">Dirección de Planificación y Desarrollo</p>
                <p className="text-xs text-foreground/70 mt-2">Sistema de Presupuesto</p>
            </div>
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
