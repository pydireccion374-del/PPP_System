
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
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" className="h-40">
              <rect width="100%" height="100%" fill="#002D62"/>
              <text 
                x="300" 
                y="60" 
                font-family="Arial, sans-serif" 
                font-weight="bold" 
                font-size="24" 
                fill="white" 
                text-anchor="middle"
              >GOBIERNO DE LA</text>
              <text 
                x="300" 
                y="100" 
                font-family="Arial, sans-serif" 
                font-weight="bold" 
                font-size="32" 
                fill="white" 
                text-anchor="middle"
              >REPUBLICA</text>
              <text 
                x="300" 
                y="150" 
                font-family="Arial, sans-serif" 
                font-weight="bold" 
                font-size="36" 
                fill="#CE1126" 
                text-anchor="middle"
              >DOMINICANA</text>
              <text 
                x="300" 
                y="210" 
                font-family="Arial, sans-serif" 
                font-weight="bold" 
                font-size="24" 
                fill="white" 
                text-anchor="middle"
              >MINISTERIO DE</text>
              <text 
                x="300" 
                y="250" 
                font-family="Arial, sans-serif" 
                font-weight="bold" 
                font-size="36" 
                fill="white" 
                text-anchor="middle"
              >CULTURA</text>
            </svg>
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
