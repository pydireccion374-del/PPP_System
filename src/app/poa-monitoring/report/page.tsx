import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PoaReportPage() {
  return (
    <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Informe Trimestral de POA</h1>
                <p className="text-muted-foreground">
                    Aquí se mostrará un resumen detallado del progreso trimestral del POA.
                </p>
            </div>
            <Button asChild variant="outline">
                <Link href="/poa-monitoring">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver al Monitoreo
                </Link>
            </Button>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Detalles del Informe</CardTitle>
                <CardDescription>
                    (Próximamente: más detalles y visualizaciones del informe trimestral)
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">El contenido del informe se desarrollará a continuación.</p>
            </CardContent>
        </Card>
    </div>
  );
}

    