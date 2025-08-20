
'use client';

import React, { useActionState, useEffect } from 'react';
import { updateProject } from '@/app/actions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Project, AreaDetails } from '@/lib/types';
import { Edit, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const initialState = {
  errors: {},
  success: false,
};

interface EditProjectFormProps {
  project: Project;
  areas: AreaDetails[];
}

export function EditProjectForm({ project, areas }: EditProjectFormProps) {
  const [state, dispatch] = useActionState(updateProject, initialState);
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);

  useEffect(() => {
    if (state.success) {
      toast({ title: 'Proyecto Actualizado', description: 'El proyecto ha sido actualizado exitosamente.' });
      setIsOpen(false);
    } else if (state.errors && Object.keys(state.errors).length > 0) {
      const errorMessages = Object.values(state.errors).flat().join('\n');
      if (errorMessages) {
        toast({
          variant: 'destructive',
          title: 'Error al actualizar',
          description: <pre className="whitespace-pre-wrap">{errorMessages}</pre>,
        });
      }
    }
  }, [state, toast]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Edit className="h-4 w-4" />
          <span className="sr-only">Editar Proyecto</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Proyecto</DialogTitle>
          <DialogDescription>
            Realice cambios en el proyecto. Haga clic en guardar cuando haya terminado.
          </DialogDescription>
        </DialogHeader>
        <form action={dispatch}>
            <input type="hidden" name="id" value={project.id} />
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Proyecto</Label>
                    <Textarea id="name" name="name" defaultValue={project.name} required />
                    {state.errors?.name && <p className="text-destructive text-sm mt-1">{state.errors.name as string}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="area">Área</Label>
                    <Select name="area" defaultValue={project.area} required>
                        <SelectTrigger id="area">
                            <SelectValue placeholder="Seleccione un área" />
                        </SelectTrigger>
                        <SelectContent>
                            {areas.map(area => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    {state.errors?.area && <p className="text-destructive text-sm mt-1">{state.errors.area as string}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="subProduct">Sub-Producto</Label>
                    <Input id="subProduct" name="subProduct" defaultValue={project.subProduct} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="igpProduct">Producto IGP</Label>
                    <Input id="igpProduct" name="igpProduct" defaultValue={project.igpProduct} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="budgetProgram">Programa Presupuestario</Label>
                    <Input id="budgetProgram" name="budgetProgram" defaultValue={project.budgetProgram} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="assignedAmount">Monto Asignado</Label>
                    <Input id="assignedAmount" name="assignedAmount" type="number" defaultValue={project.assignedAmount} />
                    {state.errors?.assignedAmount && <p className="text-destructive text-sm mt-1">{state.errors.assignedAmount as string}</p>}
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit">
                    <Save className="mr-2" />
                    Guardar Cambios
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
