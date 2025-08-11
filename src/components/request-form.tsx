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
          <CardTitle className="font-headline">New Budget Request</CardTitle>
          <CardDescription>
            Fill out the form below to submit a new budget request.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="department">Department</Label>
              <Select name="department" defaultValue="Marketing" required>
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Engineering">Engineering</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Amount (USD)</Label>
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
            <Label htmlFor="justification">Justification</Label>
            <Textarea
              id="justification"
              name="justification"
              placeholder="Provide a detailed reason for this request..."
              required
              rows={5}
            />
          </div>
          <div>
            <Label htmlFor="supportingDocumentationUrls">
              Supporting Documentation URLs
            </Label>
            <Input
              id="supportingDocumentationUrls"
              name="supportingDocumentationUrls"
              placeholder="e.g., https://example.com/doc1, https://example.com/doc2"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Provide comma-separated URLs.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit">
            <Save className="mr-2" />
            Submit Request
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
