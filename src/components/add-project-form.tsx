
'use client';

import React, { useActionState, useEffect, useRef, useState } from 'react';
import { createProjectAction } from '@/app/actions';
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
import type { AreaDetails, SubProduct } from '@/lib/types';
import { PlusCircle, Save, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

const initialState = {
  errors: {},
  success: false,
};

interface AddProjectFormProps {
  areas: AreaDetails[];
  onProjectAdd: () => void;
}

const igpProducts = [
    '5849-Publicaciones y ediciones de obras literarias artísticas y culturales',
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

const availableYears = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i);


export function AddProjectForm({ areas, onProjectAdd }: AddProjectFormProps) {
  const [state, dispatch, isPending] = useActionState(createProjectAction, initialState);
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const [subProducts, setSubProducts] = useState<Partial<SubProduct>[]>([]);
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    if (!isOpen) return;
    
    if (state.success) {
      toast({ title: 'Proyecto Creado', description: 'El nuevo proyecto ha sido creado exitosamente.' });
      onProjectAdd();
      setIsOpen(false);
    } else if (state.errors && Object.keys(state.errors).length > 0) {
      const errorMessages = Object.values(state.errors).flat().join('\n');
      if (errorMessages) {
        toast({
          variant: 'destructive',
          title: 'Error al crear',
          description: <pre className="whitespace-pre-wrap">{errorMessages}</pre>,
        });
      }
    }
  }, [state, toast, onProjectAdd, isOpen]);

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      formRef.current?.reset();
      setSubProducts([]);
      setSelectedYear(String(new Date().getFullYear()));
    }
  }

  const addSubProduct = () => {
    setSubProducts([...subProducts, { name: '', unitOfMeasure: '', annualGoal: undefined }]);
  };

  const handleSubProductChange = (index: number, field: keyof SubProduct, value: string | number) => {
    const newSubProducts = [...subProducts];
    const subProduct = newSubProducts[index];
    
    if (field === 'annualGoal') {
        (subProduct as any)[field] = value === '' ? undefined : Number(value);
    } else {
        (subProduct as any)[field] = value;
    }
    
    setSubProducts(newSubProducts);
  };

  const removeSubProduct = (index: number) => {
    setSubProducts(subProducts.filter((_, i) => i !== index));
  };


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2" />
          Nuevo Proyecto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Añadir Nuevo Proyecto</DialogTitle>
          <DialogDescription>
            Complete los detalles del nuevo proyecto. Haga clic en guardar cuando haya terminado.
          </DialogDescription>
        </DialogHeader>
        <form
          ref={formRef}
          action={dispatch}
        >
            <input type="hidden" name="subProducts" value={JSON.stringify(subProducts)} />
            <input type="hidden" name="year" value={selectedYear} />
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Proyecto</Label>
                    <Textarea id="name" name="name" placeholder="Ingrese el nombre del proyecto" required />
                    {state.errors?.name && <p className="text-destructive text-sm mt-1">{state.errors.name as string}</p>}
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="area">Área</Label>
                        <Select name="area" required>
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
                        <Input id="assignedAmount" name="assignedAmount" type="number" placeholder="0.00" />
                        {state.errors?.assignedAmount && <p className="text-destructive text-sm mt-1">{state.errors.assignedAmount as string}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="year-select">Año</Label>
                        <Select value={selectedYear} onValueChange={setSelectedYear}>
                            <SelectTrigger id="year-select">
                                <SelectValue placeholder="Seleccione un año" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableYears.map(year => (
                                    <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {state.errors?.year && <p className="text-destructive text-sm mt-1">{state.errors.year as string}</p>}
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label htmlFor="igpProduct">Producto IGP</Label>
                        <Select name="igpProduct">
                            <SelectTrigger id="igpProduct">
                                <SelectValue placeholder="Seleccione un producto IGP" />
                            </SelectTrigger>
                            <SelectContent>
                                {igpProducts.map((product) => (
                                    <SelectItem key={product} value={product}>{product}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="budgetProgram">Programa Presupuestario</Label>
                        <Select name="budgetProgram">
                            <SelectTrigger id="budgetProgram">
                                <SelectValue placeholder="Seleccione un programa" />
                            </SelectTrigger>
                            <SelectContent>
                                {budgetPrograms.map((program) => (
                                    <SelectItem key={program} value={program}>{program}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Separator className="my-4" />
                 <div>
                    <h4 className="font-medium text-lg mb-2">Sub-Productos</h4>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-2/5">Descripción</TableHead>
                                    <TableHead>Unidad de Medida</TableHead>
                                    <TableHead>Meta Anual</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subProducts.map((sp, index) => (
                                    <TableRow key={index}>
                                        <TableCell>
                                            <Input placeholder="Descripción del sub-producto" value={sp.name} onChange={(e) => handleSubProductChange(index, 'name', e.target.value)} />
                                        </TableCell>
                                        <TableCell>
                                            <Input placeholder="Ej: Informes" value={sp.unitOfMeasure} onChange={(e) => handleSubProductChange(index, 'unitOfMeasure', e.target.value)} />
                                        </TableCell>
                                        <TableCell>
                                            <Input type="number" placeholder="Ej: 10" value={sp.annualGoal ?? ''} onChange={(e) => handleSubProductChange(index, 'annualGoal', e.target.value)} />
                                        </TableCell>
                                        <TableCell>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeSubProduct(index)}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                 {subProducts.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">No hay sub-productos añadidos.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addSubProduct}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir Sub-Producto
                    </Button>
                 </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                    <Save className="mr-2" />
                    {isPending ? 'Guardando...' : 'Guardar Proyecto'}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
