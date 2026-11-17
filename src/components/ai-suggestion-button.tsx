'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import type { BudgetRequest } from '@/lib/types';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';

interface AiSuggestionResponse {
  summary?: string;
  suggestedStatus?: 'pending' | 'approved' | 'rejected' | 'modificacion';
  reason?: string;
  budgetCheck?: string;
  error?: string;
}

interface AiSuggestionButtonProps {
  request: BudgetRequest;
  assignedBudget?: number | null;
  availableBudget?: number | null;
}

export function AiSuggestionButton({
  request,
  assignedBudget = null,
  availableBudget = null,
}: AiSuggestionButtonProps) {
  const [suggestion, setSuggestion] = useState<AiSuggestionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleGetSuggestion = async () => {
    setIsOpen(true);
    setIsLoading(true);
    setSuggestion(null);
    try {
      const response = await fetch('/api/gemini/analyze-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proyecto: request.proyecto,
          projectName: request.projectName,
          area: request.area,
          amount: request.amount,
          assignedBudget,
          availableBudget,
          justification: request.justification,
          items: request.items,
          supportingDocumentationUrls: request.supportingDocumentationUrls,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSuggestion({ error: data.error || 'No se pudo obtener el análisis de IA.' });
      } else {
        setSuggestion(data);
      }
    } catch {
      setSuggestion({ error: 'Error de conexión al analizar la solicitud.' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusVariant = (status?: string) => {
    if (!status) return 'secondary';
    switch (status.toLowerCase()) {
      case 'approved':
      case 'aprobado':
        return 'success';
      case 'rejected':
      case 'rechazado':
        return 'destructive';
      case 'pending':
      case 'pendiente':
        return 'pending';
      case 'modificacion':
      case 'modificación':
        return 'warning';
      case 'en revisión':
        return 'in-review';
      default:
        return 'secondary';
    }
  };

  const translateStatus = (status?: string) => {
    if (!status) return 'Pendiente';
    switch (status.toLowerCase()) {
      case 'approved':
        return 'Aprobado';
      case 'rejected':
        return 'Rechazado';
      case 'pending':
        return 'Pendiente';
      case 'modificacion':
        return 'Devolver para Modificación';
      case 'en revisión':
        return 'En revisión';
      default:
        return status;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" onClick={handleGetSuggestion}>
          <Sparkles className="mr-2 h-4 w-4 text-primary" />
          Analizar con IA
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline flex items-center gap-2">
            <Sparkles className="text-primary h-5 w-5" /> Análisis Presupuestario con IA
          </DialogTitle>
          <DialogDescription>
            Resumen ejecutivo y recomendación basados en la justificación, rubros, documentos y
            disponibilidad presupuestaria.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-4 w-[200px]" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          {suggestion?.error && (
            <div className="text-destructive text-sm">{suggestion.error}</div>
          )}
          {suggestion && !suggestion.error && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold mb-1">Estado Sugerido</h4>
                <Badge variant={getStatusVariant(suggestion.suggestedStatus)}>
                  {translateStatus(suggestion.suggestedStatus)}
                </Badge>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-1">Resumen Ejecutivo</h4>
                <p className="text-sm text-muted-foreground">{suggestion.summary}</p>
              </div>
              {suggestion.budgetCheck && (
                <div>
                  <h4 className="text-sm font-semibold mb-1">Verificación Presupuestaria</h4>
                  <p className="text-sm text-muted-foreground">{suggestion.budgetCheck}</p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-semibold mb-1">Justificación de la Recomendación</h4>
                <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cerrar</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
