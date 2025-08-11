'use client';

import { useFormState } from 'react-dom';
import { createRequest } from '@/app/actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import React, { useEffect } from 'react';
import { areas } from '@/lib/data';

const initialState = {
  errors: {},
};

export function RequestForm() {
  const [state, formAction] = useFormState(createRequest, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.errors) {
      const errorMessages = Object.values(state.errors).flat().join(', ');
      if (errorMessages) {
        toast({
          variant: 'destructive',
          title: 'Error submitting request',
          description: errorMessages,
        });
      }
    }
  }, [state, toast]);

  return (
    <form action={formAction}>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Nueva Solicitud de Presupuesto</CardTitle>
          <CardDescription>
            Complete el siguiente formulario para enviar una nueva solicitud de presupuesto.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="area">Área</Label>
              <Select name="area" required>
                <SelectTrigger id="area">
                  <SelectValue placeholder="Seleccione un área" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Monto (USD)</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                placeholder="e.g., 5000"
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="justification">Justificación</Label>
            <Textarea
              id="justification"
              name="justification"
              placeholder="Proporcione una razón detallada para esta solicitud..."
              required
              rows={5}
            />
          </div>
          <div>
            <Label htmlFor="supportingDocumentationUrls">
              URLs de Documentación de Soporte
            </Label>
            <Input
              id="supportingDocumentationUrls"
              name="supportingDocumentationUrls"
              placeholder="e.g., https://example.com/doc1, https://example.com/doc2"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Proporcione URLs separadas por comas.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit">
            <Save className="mr-2" />
            Enviar Solicitud
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
