
'use client';

import React, { useActionState, useEffect, useRef, useState } from 'react';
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
import type { Project, AreaDetails, SubProduct } from '@/lib/types';
import { Edit, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Separator } from './ui/separator';

const initialState = {
  errors: {},
  success: false,
  message: '',
};

interface EditProjectFormProps {
  project: Project;
  areas: AreaDetails[];
  onProjectUpdate: () => void;
}

const igpProducts = [
    '5849-Publicaciones y ediciones de obras literarias artísticas y culturales',
    '5850 – Público en general disfrutando de las creaciones y expresiones humanas',
    '5850-Público en general disfrutando de las creaciones y expresiones humanas a través de recursos plásticos, lingüísticos o sonoros, bienes y servicios de las industrias culturales y reconocimientos al talento',
    '5851-Artistas e intelectuales reciben premios a la innovación y emprendimiento cultural',
    '6530-Población nacional y extranjera accede a oferta literaria a través de eventos para el fomento de la lectura y la cultura',
    '7726-Sector cultural recibe formación en arte y áreas del quehacer cultural',
    'Acciones que no generan producción'
];

const budgetPrograms = [
    '01.00.00.0001-Dirección y coordinación',
    '01.00.00.0003-Transversalización con enfoque de género',
    '11.00.00.0005-Conservación y restauración del patrimonio cultural material e inmaterial',
    '13.00.00.0002 – Estudio y medición de la cultura',
    '13.00.00.0002-Estudio y medición de la cultura',
    '13.00.00.0003-Fomento de la cultura en el exterior',
    '13.02.00.0002-Fortalecimiento técnico/profesional cultural',
    '13.05.00.0001-Publicaciones y ediciones de obras literarias, artísticas y culturales',
    '13.06.00.0001-Festivales de las expresiones artísticas y culturales',
    '13.06.00.0002-Bienales de artes',
    '13.06.00.0003-Ferias de bienes y servicios culturales',
    '13.06.00.0004-Desfile Nacional de Carnaval',
    '13.08.00.0001-Premiación de las expresiones del arte y la cultura',
    '13.10.00.0001-Ferias del Libro',
    'N/A'
];

export function EditProjectForm({ project, areas, onProjectUpdate }: EditProjectFormProps) {
  const [state, dispatch] = useActionState(updateProject, initialState);
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const isMounted = useRef(false);

  const [subProducts, setSubProducts] = useState<SubProduct[]>(project.subProducts || []);

  const handleSubProductChange = (index: number, field: keyof SubProduct, value: string) => {
    const newSubProducts = [...subProducts];
    (newSubProducts[index] as any)[field] = value;
    setSubProducts(newSubProducts);
  };

  useEffect(() => {
    // Evitar que se ejecute en el montaje inicial
    if (!isMounted.current) {
        isMounted.current = true;
        return;
    }

    if (state.success) {
      toast({ title: 'Proyecto Actualizado', description: 'El proyecto ha sido actualizado exitosamente.' });
      onProjectUpdate();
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
  }, [state, toast, onProjectUpdate]);

  const onOpenChange = (open: boolean) => {
    if (!open) {
        // Resetear el estado cuando se cierra el diálogo
        isMounted.current = false;
        formRef.current?.reset();
        setSubProducts(project.subProducts || []);
    }
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Edit className="h-4 w-4" />
          <span className="sr-only">Editar Proyecto</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Proyecto</DialogTitle>
          <DialogDescription>
            Realice cambios en el proyecto. Haga clic en guardar cuando haya terminado.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={dispatch}>
            <input type="hidden" name="id" value={project.id} />
            <input type="hidden" name="subProducts" value={JSON.stringify(subProducts)} />
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Proyecto</Label>
                    <Textarea id="name" name="name" defaultValue={project.name} required />
                    {state.errors?.name && <p className="text-destructive text-sm mt-1">{state.errors.name as string}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                        <Label htmlFor="assignedAmount">Monto Asignado</Label>
                        <Input id="assignedAmount" name="assignedAmount" type="number" defaultValue={project.assignedAmount} />
                        {state.errors?.assignedAmount && <p className="text-destructive text-sm mt-1">{state.errors.assignedAmount as string}</p>}
                    </div>
                </div>

                {subProducts.length > 0 && (
                    <>
                    <Separator className="my-4" />
                    <div>
                        <h4 className="font-medium text-lg mb-2">Sub-Productos</h4>
                        <div className="rounded-lg border">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Sub-Producto</TableHead>
                                    <TableHead>Producto IGP</TableHead>
                                    <TableHead>Programa Presupuestario</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subProducts.map((sp, index) => (
                                    <TableRow key={sp.id}>
                                        <TableCell>
                                            <Input defaultValue={sp.name} onChange={(e) => handleSubProductChange(index, 'name', e.target.value)} />
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                defaultValue={sp.igpProduct}
                                                onValueChange={(value) => handleSubProductChange(index, 'igpProduct', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccione un producto IGP" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {igpProducts.map((product) => (
                                                        <SelectItem key={product} value={product}>{product}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                defaultValue={sp.budgetProgram}
                                                onValueChange={(value) => handleSubProductChange(index, 'budgetProgram', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccione un programa" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {budgetPrograms.map((program) => (
                                                        <SelectItem key={program} value={program}>{program}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                         </Table>
                        </div>
                    </div>
                    </>
                )}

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
