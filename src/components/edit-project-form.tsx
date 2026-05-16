
'use client';
// This file is saved in UTF-8 to ensure proper rendering of Spanish characters.

import React, { useActionState, useEffect, useMemo, useState } from 'react';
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
import type { Project, AreaDetails, SubProduct, BudgetItem, AccountingAccount } from '@/lib/types';
import { Edit, Save, PlusCircle, Trash2, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Separator } from './ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from './ui/tooltip';

type EditProjectFormState = {
  errors?: {
    id?: string | string[];
    name?: string | string[];
    area?: string | string[];
    year?: string | string[];
    strategicAxis?: string | string[];
    strategicObjective?: string | string[];
    igpProduct?: string | string[];
    budgetProgram?: string | string[];
    subProducts?: string | string[];
    form?: string[];
    [key: string]: string | string[] | undefined;
  };
  success?: boolean;
};

const initialState: EditProjectFormState = {
  errors: {},
  success: false,
};

const initialBudgetItem: BudgetItem = { accountId: '', name: '', detail: '', quantity: 1, unitPrice: 0, total: 0 };


interface EditProjectFormProps {
  project: Project;
  areas: AreaDetails[];
  onProjectUpdate: () => void;
  accountingAccounts: AccountingAccount[];
}

const STRATEGIC_MAP: Record<string, string[]> = {
  '1. Optimización de la Gestión Operativa y Administrativa en el Ministerio de Cultura y sus dependencias': [
    '1.1 Asegurar una asignación presupuestaria adecuada para proyectos y procesos culturales estratégicos.',
    '1.2 Diseñar e implementar un sistema de gestión eficiente para agilizar procesos internos en las instituciones.',
    '1.3 Centralizar las estadísticas institucionales a través de plataformas tecnológicas modernas y accesibles.'
  ],
  '2. Promoción y Valoración de la Cultura Nacional': [
    '2.1 Fomentar la integración del arte, el patrimonio y las manifestaciones culturales en las políticas y programas educativos, turísticos y de desarrollo social.',
    '2.2 Crear estrategias para asegurar el acceso equitativo a actividades, espacios y eventos culturales en todo el país y a nivel internacional.',
    '2.3 Promover y fomentar el consumo de bienes y servicios culturales nacionales frente a la globalización mediante incentivos a la creación artística dominicana.'
  ],
  '3. Profesionalización y Desarrollo de las Industrias Culturales': [
    '3.1 Establecer programas de promoción y diversificación de la oferta cultural a través de formación y capacitación continúa para el acceso a nuevos mercados y públicos.',
    '3.2 Diseñar programas de incentivo y acceso a financiamiento que apoyen el desarrollo de las industrias creativas y culturales.',
    '3.3 Implementar mecanismos de protección laboral y económica para los artistas dominicanos.'
  ],
  '4. Generación de Conocimiento y Fortalecimiento del Análisis Cultural': [
    '4.1 Crear un sistema nacional de estadísticas culturales que centralice la información del sector.',
    '4.2 Fortalecer capacidades en metodologías de investigación cultural mediante alianzas con universidades y centros académicos.',
    '4.3 Regular y promover acuerdos de co-propiedad en investigaciones del sector cultural realizadas por universidades y centros privados.'
  ]
};

const strategicAxes = Object.keys(STRATEGIC_MAP);

const igpProducts = [
    '5849-S-Publicaciones y ediciones de obras literarias, artísticas y culturales',
    '5850-S-Público en general disfrutando de las creaciones y expresiones humanas a través de recursos plásticos, lingüísticos o sonoros, bienes y servicios de las industrias culturales y reconocimientos al talento',
    '5851-S-Artistas e intelectuales reciben premios a la innovación y emprendimiento cultural',
    '6530-S-Población nacional y extranjera accede a oferta literaria a través de eventos para el fomento de la lectura y la cultura',
    '7726-S-Sector cultural recibe formación en arte y áreas del quehacer cultural',
    '7167-N-Acciones que no generan producción',
    '7243-N-Acciones que no generan producción P13',
    '6953-N-Acciones que no generan producción P11'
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

export function EditProjectForm({ project, areas, onProjectUpdate, accountingAccounts }: EditProjectFormProps) {
  const [state, dispatch, isPending] = useActionState(updateProject as any, initialState) as unknown as [EditProjectFormState, (payload: any) => void, boolean];
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const [subProducts, setSubProducts] = useState<Partial<SubProduct>[]>(() => {
    return project.subProducts?.map(sp => ({ ...sp, budgetItems: sp.budgetItems || [] })) || [];
  });

  const [isRubroModalOpen, setIsRubroModalOpen] = useState(false);
  const [editingSubProductIndex, setEditingSubProductIndex] = useState<number | null>(null);
  const [subProductsToDelete, setSubProductsToDelete] = useState<string[]>([]);
  const [currentBudgetItems, setCurrentBudgetItems] = useState<BudgetItem[]>([]);
  
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const [accountIdPopoverOpen, setAccountIdPopoverOpen] = useState(false);
  const [namePopoverOpen, setNamePopoverOpen] = useState(false);

  const [selectedAxis, setSelectedAxis] = useState<string>(project.strategicAxis || '');
  const [selectedObjective, setSelectedObjective] = useState<string>(project.strategicObjective || '');

  const filteredObjectives = useMemo(() => {
    return selectedAxis ? STRATEGIC_MAP[selectedAxis] || [] : [];
  }, [selectedAxis]);

  const onAxisChange = (val: string) => {
    setSelectedAxis(val);
    setSelectedObjective(''); // Reset objective when axis changes
  };

  const totalProjectAmount = useMemo(() => {
    return subProducts.reduce((projectTotal, sp) => {
      const subProductTotal = sp.budgetItems?.reduce((spTotal, item) => spTotal + item.total, 0) ?? 0;
      return projectTotal + subProductTotal;
    }, 0);
  }, [subProducts]);


  useEffect(() => {
    if (!isOpen) return;
    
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
  }, [state, toast, onProjectUpdate, isOpen]);


  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset state when dialog closes
      if (formRef.current) {
        formRef.current.reset();
        setSubProducts(project.subProducts?.map(sp => ({ ...sp, budgetItems: sp.budgetItems || [] })) || []);
        // This is a way to reset the useActionState
        React.startTransition(() => {
          dispatch({ type: 'reset' }); 
        });
      }
    }
  }

  const openRubroModal = (index: number) => {
    setEditingSubProductIndex(index);
    setCurrentBudgetItems(subProducts[index].budgetItems || []);
    setIsRubroModalOpen(true);
  };

  const handleAddSubProduct = () => {
<<<<<<< HEAD
    setSubProducts([...subProducts, { name: '', unitOfMeasure: '', annualGoal: 0, budgetItems: [] } as Partial<SubProduct>]);
=======
    setSubProducts([...subProducts, { name: '', unitOfMeasure: '', annualGoal: 0, budgetItems: [] }]);
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
  };

  const handleRemoveSubProduct = (index: number) => {
    const spToRemove = subProducts[index];
    if (spToRemove.id) {
        setSubProductsToDelete([...subProductsToDelete, spToRemove.id]);
    }
    setSubProducts(subProducts.filter((_, i) => i !== index));
  };


  const handleSaveRubros = () => {
    if (editingSubProductIndex !== null) {
      const newSubProducts = [...subProducts];
      newSubProducts[editingSubProductIndex].budgetItems = currentBudgetItems;
      setSubProducts(newSubProducts);
    }
    setIsRubroModalOpen(false);
    setEditingSubProductIndex(null);
  };
  
  const validateItem = (item: BudgetItem) => {
    const errors: Record<string, string | null> = {};
    if (!item.name?.trim()) errors.name = 'La denominación es requerida.';
    if (isNaN(item.quantity) || item.quantity < 1) errors.quantity = 'La cantidad debe ser al menos 1.';
    if (isNaN(item.unitPrice)) errors.unitPrice = 'El precio unitario es requerido.';
    setItemErrors(errors);
    return Object.values(errors).every(v => v === null);
  };

   const handleItemChange = (field: keyof BudgetItem, value: string | number) => {
    let updatedItem = {...currentItem, [field]: value};
    
    if (field === 'accountId') {
        const account = accountingAccounts.find(acc => acc.id === value);
        if (account) updatedItem.name = account.name;
    }
    if (field === 'name') {
        const account = accountingAccounts.find(acc => acc.name === value);
        if (account) updatedItem.accountId = account.id;
    }
    if (field === 'quantity' || field === 'unitPrice') {
        if(field === 'quantity') updatedItem.quantity = Number(value) || 0;
        if(field === 'unitPrice') updatedItem.unitPrice = Number(value) || 0;
    }
    updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
    setCurrentItem(updatedItem);
  };
  
  const handleSaveItem = () => {
    if (!validateItem(currentItem)) return;
    const newItems = [...currentBudgetItems];
    if (editingItemIndex !== null) {
      newItems[editingItemIndex] = currentItem;
      setCurrentBudgetItems(newItems);
    } else {
      setCurrentBudgetItems([...newItems, currentItem]);
    }
    setIsItemModalOpen(false);
    setEditingItemIndex(null);
    setCurrentItem(initialBudgetItem);
    setItemErrors({});
  };

  const handleEditItem = (index: number) => {
    setEditingItemIndex(index);
    setCurrentItem(currentBudgetItems[index]);
    setIsItemModalOpen(true);
  };

  const removeItem = (index: number) => {
    setCurrentBudgetItems(currentBudgetItems.filter((_, i) => i !== index));
  };
  
  useEffect(() => {
    if(isItemModalOpen) {
        validateItem(currentItem);
    }
  }, [currentItem, isItemModalOpen]);
  
  const isItemFormInvalid = Object.values(itemErrors).some(v => v !== null);
  
  const tooltipContent = isItemFormInvalid ? (
    <div className="text-left">
      <p className="font-semibold mb-1">Campos requeridos:</p>
       <ul className="list-disc pl-4">
        {Object.entries(itemErrors).map(([key, error]) => (
            error && <li key={key}>{error}</li>
        ))}
      </ul>
    </div>
  ) : 'Añadir Rubro';


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Edit className="h-4 w-4" />
          <span className="sr-only">Editar Proyecto</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Editar Proyecto</DialogTitle>
          <DialogDescription>
            Realice cambios en el proyecto. Haga clic en guardar cuando haya terminado.
          </DialogDescription>
        </DialogHeader>
        <form
          ref={formRef}
          action={dispatch}
        >
            <input type="hidden" name="id" value={project.id} />
            <input type="hidden" name="subProducts" value={JSON.stringify(subProducts)} />
            <input type="hidden" name="subProductsToDelete" value={JSON.stringify(subProductsToDelete)} />
            <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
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
                        <Label htmlFor="year">Año</Label>
                        <Input id="year" name="year" type="number" defaultValue={project.year} placeholder="Ej: 2025"/>
                        {state.errors?.year && <p className="text-destructive text-sm mt-1">{state.errors.year as string}</p>}
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="strategicAxis">Eje Estratégico</Label>
                        <Select name="strategicAxis" value={selectedAxis} onValueChange={onAxisChange}>
                            <SelectTrigger id="strategicAxis">
                                <SelectValue placeholder="Seleccione un eje estratégico" />
                            </SelectTrigger>
                            <SelectContent>
                                {strategicAxes.map((axis) => (
                                    <SelectItem key={axis} value={axis}>{axis}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="strategicObjective">Objetivo Estratégico</Label>
                        <Select 
                          name="strategicObjective" 
                          value={selectedObjective} 
                          onValueChange={setSelectedObjective}
                          disabled={!selectedAxis}
                        >
                            <SelectTrigger id="strategicObjective">
                                <SelectValue placeholder={selectedAxis ? "Seleccione un objetivo" : "Primero seleccione un eje"} />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredObjectives.map((obj) => (
                                    <SelectItem key={obj} value={obj}>{obj}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label htmlFor="igpProduct">Producto IGP</Label>
                        <Select name="igpProduct" defaultValue={project.igpProduct}>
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
                        <Select name="budgetProgram" defaultValue={project.budgetProgram}>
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
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-lg">Sub-Productos</h4>
                        <Button type="button" variant="outline" size="sm" onClick={handleAddSubProduct}>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Añadir Sub-Producto
                        </Button>
                    </div>
                    <div className="rounded-md border overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="min-w-[200px]">Descripción</TableHead>
                                    <TableHead className="min-w-[150px]">Unidad de Medida</TableHead>
                                    <TableHead className="min-w-[100px]">Meta Anual</TableHead>
                                    <TableHead className="text-right min-w-[120px]">Presupuesto</TableHead>
                                    <TableHead className="text-center min-w-[160px]">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {subProducts.map((sp, index) => {
                                     const subProductTotal = sp.budgetItems?.reduce((total, item) => total + item.total, 0) ?? 0;
                                    return(
                                    <TableRow key={index}>
                                        <TableCell>
                                            <Input
                                                value={sp.name}
                                                onChange={(e) => {
                                                    const newSubProducts = [...subProducts];
                                                    newSubProducts[index].name = e.target.value;
                                                    setSubProducts(newSubProducts);
                                                }}
                                                placeholder="Nombre del sub-producto"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                value={sp.unitOfMeasure || ''}
                                                onChange={(e) => {
                                                    const newSubProducts = [...subProducts];
                                                    newSubProducts[index].unitOfMeasure = e.target.value;
                                                    setSubProducts(newSubProducts);
                                                }}
                                                placeholder="Ej. Personas"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                type="number"
                                                value={sp.annualGoal || ''}
                                                onChange={(e) => {
                                                    const newSubProducts = [...subProducts];
                                                    newSubProducts[index].annualGoal = e.target.value ? Number(e.target.value) : undefined;
                                                    setSubProducts(newSubProducts);
                                                }}
                                                placeholder="0"
                                                className="w-24"
                                            />
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(subProductTotal)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex justify-center gap-2">
                                                <Button type="button" variant="outline" size="sm" onClick={() => openRubroModal(index)} title="Gestionar Rubros">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveSubProduct(index)} title="Eliminar Sub-Producto">
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )})}
                                 {subProducts.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center text-muted-foreground">No hay sub-productos en este proyecto.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                 </div>
                 <div className="p-4 bg-muted rounded-lg text-right">
                    <p className="text-sm font-medium">Monto Total del Proyecto (Calculado):</p>
                    <p className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalProjectAmount)}</p>
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                    <Save className="mr-2" />
                    {isPending ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
            </DialogFooter>
        </form>
         <Dialog open={isRubroModalOpen} onOpenChange={setIsRubroModalOpen}>
            <DialogContent className="sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Gestionar Rubros para Sub-Producto</DialogTitle>
                    <DialogDescription>{subProducts[editingSubProductIndex || 0]?.name || ''}</DialogDescription>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Auxiliar</TableHead>
                                <TableHead>Denominación</TableHead>
                                <TableHead>Detalle</TableHead>
                                <TableHead>Cant.</TableHead>
                                <TableHead>Precio Unit.</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentBudgetItems.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>{item.accountId}</TableCell>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.detail}</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell>{item.unitPrice}</TableCell>
                                    <TableCell>{item.total}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="icon" onClick={() => handleEditItem(index)}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" onClick={() => removeItem(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => { setIsItemModalOpen(true); setEditingItemIndex(null); setCurrentItem(initialBudgetItem); }}>Añadir Rubro</Button>
                    <Button onClick={handleSaveRubros}>Guardar Rubros</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
         <Dialog open={isItemModalOpen} onOpenChange={setIsItemModalOpen}>
            <DialogContent>
                <DialogHeader><DialogTitle>{editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                     <div className="space-y-2">
                        <Label>Auxiliar</Label>
                        <Popover open={accountIdPopoverOpen} onOpenChange={setAccountIdPopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" aria-expanded={accountIdPopoverOpen} className="w-full justify-between">
                                {currentItem.accountId || "Seleccionar auxiliar..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Buscar auxiliar..." />
                                    <CommandList>
                                        <CommandEmpty>No se encontró el auxiliar.</CommandEmpty>
                                        <CommandGroup>
                                        {accountingAccounts.map((account) => (
                                            <CommandItem
                                            key={account.id}
                                            value={account.id}
                                            onSelect={(currentValue) => {
                                                handleItemChange('accountId', currentValue === currentItem.accountId ? '' : currentValue);
                                                setAccountIdPopoverOpen(false);
                                            }}
                                            >
                                            <Check className={cn("mr-2 h-4 w-4", currentItem.accountId === account.id ? "opacity-100" : "opacity-0")}/>
                                            {account.id} - {account.name}
                                            </CommandItem>
                                        ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                        <Label>Denominación</Label>
                        <Popover open={namePopoverOpen} onOpenChange={setNamePopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" aria-expanded={namePopoverOpen} className="w-full justify-between">
                                    <span className="truncate">{currentItem.name || "Seleccionar denominación..."}</span>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Buscar denominación..." />
                                    <CommandList>
                                        <CommandEmpty>No se encontró la denominación.</CommandEmpty>
                                        <CommandGroup>
                                            {accountingAccounts.map((account) => (
                                                <CommandItem
                                                key={account.id}
                                                value={account.name}
                                                onSelect={(currentValue) => {
                                                    handleItemChange('name', currentValue === currentItem.name ? '' : currentValue);
                                                    setNamePopoverOpen(false);
                                                }}
                                                >
                                                <Check className={cn("mr-2 h-4 w-4", currentItem.name === account.name ? "opacity-100" : "opacity-0")}/>
                                                {account.name} ({account.id})
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        {itemErrors.name && <p className="text-destructive text-sm mt-1">{itemErrors.name}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="item-detail">Detalle del Rubro</Label>
                        <Textarea id="item-detail" value={currentItem.detail} onChange={(e) => handleItemChange('detail', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="item-quantity">Cantidad</Label>
                            <Input id="item-quantity" type="number" value={currentItem.quantity} onChange={(e) => handleItemChange('quantity', e.target.value)} />
                             {itemErrors.quantity && <p className="text-destructive text-sm mt-1">{itemErrors.quantity}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="item-unitPrice">Precio Unit. (DOP)</Label>
                            <Input id="item-unitPrice" type="number" value={currentItem.unitPrice} onChange={(e) => handleItemChange('unitPrice', e.target.value)} />
                             {itemErrors.unitPrice && <p className="text-destructive text-sm mt-1">{itemErrors.unitPrice}</p>}
                        </div>
                    </div>
                    <div>
                        <div className="text-right font-medium">Total: {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(currentItem.total)}</div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" type="button" onClick={() => setIsItemModalOpen(false)}>Cancelar</Button>
                     <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className={isItemFormInvalid ? 'cursor-not-allowed' : ''}>
                                <Button onClick={handleSaveItem} aria-disabled={isItemFormInvalid} disabled={isItemFormInvalid} type="button">
                                    {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                                </Button>
                            </div>
                        </TooltipTrigger>
                        {isItemFormInvalid && <TooltipContent side="top">{tooltipContent}</TooltipContent>}
                    </Tooltip>
                    </TooltipProvider>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
