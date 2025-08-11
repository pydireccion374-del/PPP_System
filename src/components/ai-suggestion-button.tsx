'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { getAiSuggestion } from '@/app/actions';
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
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function AiSuggestionButton({ request }: { request: BudgetRequest }) {
  const [suggestion, setSuggestion] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleGetSuggestion = async () => {
    setIsOpen(true);
    setIsLoading(true);
    setSuggestion(null);
    const result = await getAiSuggestion(request.justification, request.supportingDocumentationUrls);
    setSuggestion(result);
    setIsLoading(false);
  };
  
  const getStatusVariant = (status?: string) => {
    if (!status) return 'secondary';
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'destructive';
      case 'pending':
      default:
        return 'secondary';
    }
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">AI Assistant</CardTitle>
        </CardHeader>
        <CardContent>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full" onClick={handleGetSuggestion}>
                <Sparkles className="mr-2 text-primary" />
                Get AI Suggestion
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle className="font-headline flex items-center gap-2">
                    <Sparkles className="text-primary" /> AI Suggestion
                </DialogTitle>
                <DialogDescription>
                    GenAI analysis of the request justification and documents.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                {isLoading && (
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-[150px]" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-8 w-full" />
                    </div>
                )}
                {suggestion?.error && (
                    <div className="text-destructive text-sm">{suggestion.error}</div>
                )}
                {suggestion && !suggestion.error && (
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-1">Suggested Status</h4>
                            <Badge variant={getStatusVariant(suggestion.suggestedStatus)}>{suggestion.suggestedStatus}</Badge>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-1">Reason</h4>
                            <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-1">Summary</h4>
                            <p className="text-sm text-muted-foreground">{suggestion.summary}</p>
                        </div>
                    </div>
                )}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="secondary">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
            </Dialog>
        </CardContent>
    </Card>

  );
}
