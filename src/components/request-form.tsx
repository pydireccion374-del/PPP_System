
'use client';

import React, { useActionState, useEffect, useState } from 'react';
import { createRequest, updateRequest } from '@/app/actions';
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
import { File, Plus, Save, Trash2, AlertTriangle, Archive, Send, Check, Loader2, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { areas, areaDetails, getRequests, getProjectsByArea, getCurrentUser, projects as allProjects } from '@/lib/data';
import type { Area, BudgetItem, Project, BudgetRequest, AccountingAccount, MilestoneItem, User } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ChevronsUpDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { format } from "date-fns"
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

const initialState = {
  errors: {},
};

// Lazy load the accounting accounts
const getAccountingAccounts = async (): Promise<AccountingAccount[]> => {
    const dataModule = await import('@/lib/data');
    return dataModule.accountingAccounts;
};

const initialBudgetItem: BudgetItem = { accountId: '', name: '', detail: '', quantity: 1, unitPrice: 0, total: 0 };


export function RequestForm({ request, isOffSchedule = false }: { request?: BudgetRequest, isOffSchedule?: boolean }) {
  const isEditing = !!request;
  const formAction = isEditing ? updateRequest : createRequest;
  const [state, dispatchFormAction] = useActionState(formAction, initialState);
  const { toast } = useToast();

  const currentUser = getCurrentUser();
  const supervisors = Object.values(areaDetails).map(detail => detail.manager);
  const uniqueSupervisors = Array.from(new Map(supervisors.map(s => [s.email, s])).values());

  const [accountingAccounts, setAccountingAccounts] = useState<AccountingAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);

  const [selectedArea, setSelectedArea] = useState<Area | undefined>(request?.area);
  
  const [projects, setProjects] = useState<Project[]>(allProjects);
  
  const initialSelectedProject = isEditing && request?.proyecto
    ? allProjects.find(p => p.name === request.proyecto) || null
    : null;
  const [selectedProject, setSelectedProject] = useState<Project | null>(initialSelectedProject);

  const [items, setItems] = useState<BudgetItem[]>(request?.items || []);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(request?.milestones || [{ activity: '', startDate: '', endDate: '' }]);
  const [totalAmount, setTotalAmount] = useState(request?.amount || 0);
  const [availableProjectBudget, setAvailableProjectBudget] = useState<number | null>(null);
  const [committedProjectBudget, setCommittedProjectBudget] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // State for the item modal
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [popoverOpen, setPopoverOpen] = useState<{name: boolean, code: boolean}>({name: false, code: false});
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    getAccountingAccounts().then(accounts => {
        setAccountingAccounts(accounts);
        setAccountsLoading(false);
    });
  }, []);

  // Effect to update projects list and clear selected project when area changes
   useEffect(() => {
    if (selectedArea) {
      const areaProjects = getProjectsByArea(selectedArea);
      setProjects(areaProjects);
      if (!isEditing || (isEditing && request?.area !== selectedArea)) {
        setSelectedProject(null);
        setSelectedPoaProduct('');
      }
    } else {
      setProjects([]); 
    }
  }, [selectedArea, isEditing, request?.area]);


  useEffect(() => {
    if (selectedProject?.assignedAmount != null) {
        const allRequests = getRequests();
        const committedBudget = allRequests
            .filter(r => r.proyecto === selectedProject.name && (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') && r.id !== request?.id)
            .reduce((sum, r) => sum + (r.assignedAmount ?? r.amount), 0);
        const available = selectedProject.assignedAmount - committedBudget;
        setAvailableProjectBudget(available);
        setCommittedProjectBudget(committedBudget);
    } else {
        setAvailableProjectBudget(null);
        setCommittedProjectBudget(null);
    }
  }, [selectedProject, request?.id, items]);

  useEffect(() => {
    if (state?.errors) {
      const errorMessages = Object.values(state.errors).flat().join('\n');
      if (errorMessages) {
        toast({
          variant: 'destructive',
          title: 'Error al enviar la solicitud',
          description: <pre className="whitespace-pre-wrap">{errorMessages}</pre>,
        });
      }
    }
  }, [state, toast]);

  useEffect(() => {
    const newTotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
    setTotalAmount(newTotal);
  }, [items]);

 const handleItemChange = (field: keyof BudgetItem, value: string | number) => {
    const updatedItem = {...currentItem, [field]: value};

    if (field === 'accountId') {
        const account = accountingAccounts.find(acc => acc.id === value);
        if (account) updatedItem.name = account.name;
    }

    if (field === 'name') {
        const account = accountingAccounts.find(acc => acc.name === value);
        if (account) { 
            updatedItem.accountId = account.id;
        } else {
            updatedItem.accountId = ''; // Custom name, clear accountId
        }
    }

    if (field === 'quantity' || field === 'unitPrice') {
        if(field === 'quantity') updatedItem.quantity = Number(value) || 0;
        if(field === 'unitPrice') updatedItem.unitPrice = Number(value) || 0;
    }

    updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
    setCurrentItem(updatedItem);
  };
  

   const handleMilestoneChange = (index: number, field: keyof MilestoneItem, value: string) => {
        const newMilestones = [...milestones];
        (newMilestones[index] as any)[field] = value;
        setMilestones(newMilestones);
    };

  const handleAutoGrow = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = (e.target.scrollHeight) + 'px';
  };

  const handleProjectChange = (projectName: string) => {
    const project = allProjects.find(p => p.name === projectName) || null;
    setSelectedProject(project);
  }
  
  const handleSaveItem = () => {
    if (!currentItem.name || currentItem.name.trim() === '') {
        toast({
            variant: 'destructive',
            title: 'Error de Validación',
            description: 'La denominación del rubro no puede estar vacía.',
        });
        return;
    }
    if (currentItem.quantity < 1) {
        toast({
            variant: 'destructive',
            title: 'Error de Validación',
            description: 'La cantidad debe ser al menos 1.',
        });
        return;
    }
      
    if (editingItemIndex !== null) {
      const newItems = [...items];
      newItems[editingItemIndex] = currentItem;
      setItems(newItems);
    } else {
      setItems([...items, currentItem]);
    }
    setEditingItemIndex(null);
    setCurrentItem(initialBudgetItem);
    setIsItemModalOpen(false);
  };

  const handleEditItem = (index: number) => {
    setEditingItemIndex(index);
    setCurrentItem(items[index]);
    setIsItemModalOpen(true);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };
  
  const addMilestone = () => {
    setMilestones([...milestones, { activity: '', startDate: '', endDate: '' }]);
  };

  const removeMilestone = (index: number) => {
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files));
    }
  };

  const [poaProductPopoverOpen, setPoaProductPopoverOpen] = useState(false);
  const [selectedPoaProduct, setSelectedPoaProduct] = useState(request?.poaProduct || '');
  const [searchPoaQuery, setSearchPoaQuery] = useState('');

  const currentAvailableBudget = availableProjectBudget !== null ? availableProjectBudget - totalAmount : null;
  
  const poaProductsForArea = selectedArea ? allProjects.filter(p => p.area === selectedArea) : [];
  const filteredPoaProducts = searchPoaQuery === ''
    ? poaProductsForArea
    : poaProductsForArea.filter(p => p.name.toLowerCase().includes(searchPoaQuery.toLowerCase()));

  const filteredAccounts = searchQuery === ''
    ? accountingAccounts
    : accountingAccounts.filter(account =>
        account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        account.id.toLowerCase().includes(searchQuery.toLowerCase())
      );

  return (
    <TooltipProvider>
    <form action={dispatchFormAction}>
      {isEditing && <input type="hidden" name="requestId" value={request.id} />}
       <input type="hidden" name="offSchedule" value={String(isOffSchedule)} />
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">
            {isEditing 
                ? 'Modificar Solicitud de Presupuesto' 
                : isOffSchedule 
                    ? 'Nueva Solicitud Fuera de Programación'
                    : 'Nueva Solicitud de Presupuesto'}
          </CardTitle>
          <CardDescription>
            {isEditing 
                ? `Ajuste los detalles de la solicitud y vuelva a enviarla. (Usuario: ${currentUser.name})` 
                : isOffSchedule
                    ? `Complete el formulario para una solicitud que no está en la programación financiera. (Usuario: ${currentUser.name})`
                    : `Complete el siguiente formulario para enviar una nueva solicitud de presupuesto. (Usuario: ${currentUser.name})`}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="area">Área Solicitante</Label>
              <Select name="area" required onValueChange={(value: Area) => setSelectedArea(value)} defaultValue={request?.area}>
                <SelectTrigger id="area">
                  <SelectValue placeholder="Seleccione un área" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
                </SelectContent>
              </Select>
               {state.errors?.area && <p className="text-destructive text-sm mt-1">{state.errors.area as string}</p>}
            </div>

            {isOffSchedule ? (
                <>
                    <div>
                        <Label htmlFor="projectName">Nombre del Proyecto (Requerido)</Label>
                        <Input 
                            id="projectName"
                            name="projectName"
                            placeholder="Escriba el nombre del proyecto" 
                            defaultValue={request?.projectName}
                            required 
                        />
                        {state.errors?.projectName && <p className="text-destructive text-sm mt-1">{state.errors.projectName as string}</p>}
                    </div>
                     <div>
                        <Label htmlFor="poaProduct">Producto POA (Opcional)</Label>
                        <input type="hidden" name="poaProduct" value={selectedPoaProduct} />
                        <Popover open={poaProductPopoverOpen} onOpenChange={setPoaProductPopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={poaProductPopoverOpen}
                                    className="w-full justify-between"
                                    disabled={!selectedArea}
                                >
                                    <span className="truncate">
                                        {selectedPoaProduct || "Vincular a un producto POA existente"}
                                    </span>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" side="bottom">
                                <Command>
                                    <CommandInput 
                                        placeholder="Buscar producto POA..."
                                        value={searchPoaQuery}
                                        onValueChange={setSearchPoaQuery}
                                    />
                                    <CommandEmpty>No se encontró el producto.</CommandEmpty>
                                    <CommandList>
                                        <CommandGroup>
                                            <CommandItem
                                                key="none"
                                                value=""
                                                onSelect={() => {
                                                    setSelectedPoaProduct('');
                                                    setPoaProductPopoverOpen(false);
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                    "mr-2 h-4 w-4",
                                                    !selectedPoaProduct ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                Ninguno
                                            </CommandItem>
                                            {filteredPoaProducts.map((project) => (
                                                <CommandItem
                                                    key={project.id}
                                                    value={project.name}
                                                    onSelect={(currentValue) => {
                                                        setSelectedPoaProduct(project.name === selectedPoaProduct ? "" : project.name)
                                                        setPoaProductPopoverOpen(false)
                                                    }}
                                                >
                                                    <Check
                                                        className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedPoaProduct === project.name ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    {project.name}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        {state.errors?.poaProduct && <p className="text-destructive text-sm mt-1">{state.errors.poaProduct as string}</p>}
                    </div>
                </>
            ) : (
                <div>
                    <Label htmlFor="proyecto">Proyecto (Requerido)</Label>
                    <Select name="proyecto" required onValueChange={handleProjectChange} value={selectedProject?.name}>
                        <SelectTrigger id="proyecto" disabled={!selectedArea}>
                        <SelectValue placeholder="Seleccione un proyecto" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map(project => <SelectItem key={project.id} value={project.name}>{project.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     {state.errors?.proyecto && <p className="text-destructive text-sm mt-1">{state.errors.proyecto as string}</p>}
                </div>
            )}


            <div className="md:col-span-2 grid md:grid-cols-2 gap-4">
               <div>
                  <Label htmlFor="startDate">Fecha de Inicio</Label>
                   <Input type="date" id="startDate" name="startDate" defaultValue={request?.startDate ? format(new Date(request.startDate), 'yyyy-MM-dd') : ''} required />
                   {state.errors?.startDate && <p className="text-destructive text-sm mt-1">{state.errors.startDate as string}</p>}
                </div>
                 <div>
                    <Label htmlFor="endDate">Fecha de Finalización</Label>
                    <Input type="date" id="endDate" name="endDate" defaultValue={request?.endDate ? format(new Date(request.endDate), 'yyyy-MM-dd') : ''} required />
                    {state.errors?.endDate && <p className="text-destructive text-sm mt-1">{state.errors.endDate as string}</p>}
                </div>
            </div>

          </div>
          
            {selectedArea && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg col-span-1">
                  <h4 className="font-semibold text-sm">Información del Área</h4>
                  <p className="text-sm">Gestor: <span className="font-normal">{areaDetails[selectedArea].manager.name}</span></p>
                </div>
                 {selectedProject && selectedProject.assignedAmount != null && !isOffSchedule && (
                    <div className="p-4 bg-muted rounded-lg col-span-1">
                        <h4 className="font-semibold text-sm">Información del Proyecto</h4>
                        <p className="text-sm">Presupuesto Asignado: <span className="font-normal">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(selectedProject.assignedAmount!)}</span></p>
                        {committedProjectBudget !== null && (
                           <p className="text-sm">Presupuesto Comprometido: <span className="font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(committedProjectBudget)}</span></p>
                        )}
                    </div>
                )}
              </div>
            )}
          
          <input type="hidden" name="amount" value={totalAmount} />
          <input type="hidden" name="items" value={JSON.stringify(items)} />
          <input type="hidden" name="milestones" value={JSON.stringify(milestones)} />

           <div className="space-y-4">
             {isOffSchedule ? (
                <>
                    <Separator />
                    <div className="text-center">
                        <div className="font-medium">Justificación</div>
                        <p className="text-sm italic text-muted-foreground mb-2">¿Por qué queremos lograr esto?</p>
                    </div>
                    <div>
                      <Textarea
                        id="justification"
                        name="justification"
                        placeholder="¿Cuál es la finalidad última de este proyecto?"
                        rows={2}
                        defaultValue={request?.justification}
                      />
                       {state.errors?.justification && <p className="text-destructive text-sm mt-1">{state.errors.justification as string}</p>}
                    </div>
                    <div>
                        <Textarea
                            id="antecedentes"
                            name="antecedentes"
                            placeholder="¿Qué se ha hecho anteriormente con relación a este tema?"
                            rows={2}
                            defaultValue={request?.antecedentes}
                         />
                         {state.errors?.antecedentes && <p className="text-destructive text-sm mt-1">{state.errors.antecedentes as string}</p>}
                    </div>
                    <div>
                      <Textarea
                        id="vinculacionPPP"
                        name="vinculacionPPP"
                        placeholder="¿Cómo se alinea este proyecto a los Objetivos de Desarrollo Sostenibles (ODS), Estrategia Nacional de Desarrollo (END), Plan de Gobierno, Plan Nacional Plurianual del Sectorial Público (PNPSP), Plan Estratégico Institucional (PEI) u otra política pública vigente?"
                        rows={2}
                        defaultValue={request?.vinculacionPPP}
                      />
                       {state.errors?.vinculacionPPP && <p className="text-destructive text-sm mt-1">{state.errors.vinculacionPPP as string}</p>}
                    </div>
                    <Separator />
                    <div className="text-center">
                      <div className="font-medium">Objetivos</div>
                      <p className="text-sm italic text-muted-foreground mb-2">¿Qué queremos lograr?</p>
                    </div>
                    <div>
                      <Textarea
                        id="general"
                        name="general"
                        placeholder="¿Cuál es la finalidad última de este proyecto?"
                        rows={2}
                        defaultValue={request?.general}
                      />
                       {state.errors?.general && <p className="text-destructive text-sm mt-1">{state.errors.general as string}</p>}
                    </div>
                    <div>
                      <Textarea
                        id="especificos"
                        name="especificos"
                        placeholder="¿Cuáles son las metas concretas y medibles que se pretenden alcanzar?"
                        rows={2}
                        defaultValue={request?.especificos}
                      />
                       {state.errors?.especificos && <p className="text-destructive text-sm mt-1">{state.errors.especificos as string}</p>}
                    </div>
                    <Separator />
                     <div className="text-center">
                        <div className="font-medium">Estrategia</div>
                        <p className="text-sm italic text-muted-foreground mb-2">¿Cómo lo vamos a lograr?</p>
                    </div>
                    <div>
                        <Textarea
                            id="actividades"
                            name="actividades"
                            placeholder="¿Qué es lo que vamos a hacer para conseguir los objetivos? [Ejemplo: Desarrollar capacidades en los artistas, proyectos de ley, proveer recursos, remodelaciones, formación, promoción, manifestaciones culturales, etc.)."
                            rows={3}
                            defaultValue={request?.actividades}
                        />
                        {state.errors?.actividades && <p className="text-destructive text-sm mt-1">{state.errors.actividades as string}</p>}
                    </div>
                    <div>
                        <Textarea
                            id="modeloIntervencion"
                            name="modeloIntervencion"
                            placeholder="¿Cuáles son las herramientas que vamos a utilizar para ejecutar el proyecto? [Ejemplo: asistencia técnica, donaciones, cursos, talleres, acuerdos interinstitucionales, eventos culturales, etc.]."
                            rows={3}
                            defaultValue={request?.modeloIntervencion}
                        />
                        {state.errors?.modeloIntervencion && <p className="text-destructive text-sm mt-1">{state.errors.modeloIntervencion as string}</p>}
                    </div>
                    <Separator />
                     <div className="text-center">
                        <div className="font-medium">Componentes y sus costos</div>
                        <p className="text-sm italic text-muted-foreground mb-2">¿Qué aspectos necesitas tomar en cuenta para la ejecución del proyecto?</p>
                    </div>
                     <div>
                        <h3 className="text-lg font-medium mb-2">Desglose de Rubros</h3>
                        <Card>
                            <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                <TableRow>
                                    <TableHead>Auxiliar</TableHead>
                                    <TableHead>Denominación</TableHead>
                                    <TableHead>Detalle</TableHead>
                                    <TableHead className="text-center">Cant.</TableHead>
                                    <TableHead className="text-right">Precio Unit.</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {items.map((item, index) => (
                                    <TableRow key={index}>
                                    <TableCell>{item.accountId}</TableCell>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.detail}</TableCell>
                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                    <TableCell className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.unitPrice)}</TableCell>
                                    <TableCell className="text-right font-medium">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" type="button" onClick={() => handleEditItem(index)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" type="button" onClick={() => removeItem(index)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                            </CardContent>
                        </Card>

                        <Dialog open={isItemModalOpen} onOpenChange={setIsItemModalOpen}>
                            <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="mt-4" type="button" onClick={() => { setEditingItemIndex(null); setCurrentItem(initialBudgetItem); setIsItemModalOpen(true); }}>
                                    <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label>Auxiliar</Label>
                                    <Popover open={popoverOpen.code} onOpenChange={(open) => setPopoverOpen(p => ({...p, code: open}))}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between">
                                            {currentItem.accountId || "Seleccionar auxiliar..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command>
                                            <CommandInput placeholder="Buscar auxiliar..." value={searchQuery} onValueChange={setSearchQuery} />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                                {filteredAccounts.map(account => (
                                                    <CommandItem key={account.id} value={account.id} onSelect={(value) => { handleItemChange('accountId', value); setPopoverOpen(p => ({...p, code: false})); }}>
                                                        <Check className={cn("mr-2 h-4 w-4", currentItem.accountId === account.id ? "opacity-100" : "opacity-0")} />
                                                        {account.id} - {account.name}
                                                    </CommandItem>
                                                ))}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                    <Label>Denominación</Label>
                                    <Popover open={popoverOpen.name} onOpenChange={(open) => {
                                            setPopoverOpen(p => ({...p, name: open}));
                                            if (!open) { // When closing popover
                                                handleItemChange('name', searchQuery);
                                            }
                                        }}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-auto min-h-10 text-left whitespace-normal">
                                            <span className="truncate">{currentItem.name || "Seleccionar denominación..."}</span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command shouldFilter={false}>
                                            <CommandInput placeholder="Buscar o crear denominación..." value={searchQuery} onValueChange={(value) => { setSearchQuery(value); handleItemChange('name', value); }} />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                                {filteredAccounts.map(account => (
                                                    <CommandItem key={account.name} value={account.name} onSelect={(value) => { handleItemChange('name', value); setSearchQuery(value); setPopoverOpen(p => ({...p, name: false})); }}>
                                                        <Check className={cn("mr-2 h-4 w-4", currentItem.name === account.name ? "opacity-100" : "opacity-0")} />
                                                        {account.name} ({account.id})
                                                    </CommandItem>
                                                ))}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                <Label htmlFor="item-detail">Detalle del Rubro</Label>
                                <Textarea id="item-detail" value={currentItem.detail} onChange={(e) => handleItemChange('detail', e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="item-quantity">Cantidad</Label>
                                    <Input id="item-quantity" type="number" value={currentItem.quantity} onChange={(e) => handleItemChange('quantity', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="item-unitPrice">Precio Unit. (DOP)</Label>
                                    <Input id="item-unitPrice" type="number" value={currentItem.unitPrice} onChange={(e) => handleItemChange('unitPrice', e.target.value)} />
                                </div>
                                </div>
                                <div className="text-right font-medium">Total: {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(currentItem.total)}</div>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                                <Button onClick={handleSaveItem}>
                                {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                                </Button>
                            </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        {state.errors?.items && <p className="text-destructive text-sm mt-2">{state.errors.items as string}</p>}
                        </div>
                </>
             ) : (
                <>
                    <div>
                        <Label htmlFor="justification">Justificación (Requerido)</Label>
                        <Textarea
                        id="justification"
                        name="justification"
                        placeholder="Proporcione una razón clara para la solicitud del presupuesto."
                        required
                        rows={3}
                        defaultValue={request?.justification}
                        />
                        {state.errors?.justification && <p className="text-destructive text-sm mt-1">{state.errors.justification as string}</p>}
                    </div>

                    <Separator />
                     <div>
                        <h3 className="text-lg font-medium mb-2">Desglose de Rubros</h3>
                        <Card>
                            <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                <TableRow>
                                    <TableHead>Auxiliar</TableHead>
                                    <TableHead>Denominación</TableHead>
                                    <TableHead>Detalle</TableHead>
                                    <TableHead className="text-center">Cant.</TableHead>
                                    <TableHead className="text-right">Precio Unit.</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {items.map((item, index) => (
                                    <TableRow key={index}>
                                    <TableCell>{item.accountId}</TableCell>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.detail}</TableCell>
                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                    <TableCell className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.unitPrice)}</TableCell>
                                    <TableCell className="text-right font-medium">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" type="button" onClick={() => handleEditItem(index)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" type="button" onClick={() => removeItem(index)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                            </CardContent>
                        </Card>

                        <Dialog open={isItemModalOpen} onOpenChange={setIsItemModalOpen}>
                            <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="mt-4" type="button" onClick={() => { setEditingItemIndex(null); setCurrentItem(initialBudgetItem); setIsItemModalOpen(true); }}>
                                    <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label>Auxiliar</Label>
                                    <Popover open={popoverOpen.code} onOpenChange={(open) => setPopoverOpen(p => ({...p, code: open}))}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between">
                                            {currentItem.accountId || "Seleccionar auxiliar..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command>
                                            <CommandInput placeholder="Buscar auxiliar..." value={searchQuery} onValueChange={setSearchQuery} />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                                {filteredAccounts.map(account => (
                                                    <CommandItem key={account.id} value={account.id} onSelect={(value) => { handleItemChange('accountId', account.id); setPopoverOpen(p => ({...p, code: false})); }}>
                                                        <Check className={cn("mr-2 h-4 w-4", currentItem.accountId === account.id ? "opacity-100" : "opacity-0")} />
                                                        {account.id} - {account.name}
                                                    </CommandItem>
                                                ))}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                    <Label>Denominación</Label>
                                    <Popover open={popoverOpen.name} onOpenChange={(open) => {
                                            setPopoverOpen(p => ({...p, name: open}));
                                            if (!open) { // When closing popover
                                                handleItemChange('name', searchQuery);
                                            }
                                        }}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-auto min-h-10 text-left whitespace-normal">
                                            <span className="truncate">{currentItem.name || "Seleccionar denominación..."}</span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command shouldFilter={false}>
                                            <CommandInput placeholder="Buscar o crear denominación..." value={searchQuery} onValueChange={(value) => { setSearchQuery(value); handleItemChange('name', value); }} />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                                {filteredAccounts.map(account => (
                                                    <CommandItem key={account.name} value={account.name} onSelect={(value) => { handleItemChange('name', value); setSearchQuery(value); setPopoverOpen(p => ({...p, name: false})); }}>
                                                        <Check className={cn("mr-2 h-4 w-4", currentItem.name === account.name ? "opacity-100" : "opacity-0")} />
                                                        {account.name} ({account.id})
                                                    </CommandItem>
                                                ))}
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2">
                                <Label htmlFor="item-detail">Detalle del Rubro</Label>
                                <Textarea id="item-detail" value={currentItem.detail} onChange={(e) => handleItemChange('detail', e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="item-quantity">Cantidad</Label>
                                    <Input id="item-quantity" type="number" value={currentItem.quantity} onChange={(e) => handleItemChange('quantity', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="item-unitPrice">Precio Unit. (DOP)</Label>
                                    <Input id="item-unitPrice" type="number" value={currentItem.unitPrice} onChange={(e) => handleItemChange('unitPrice', e.target.value)} />
                                </div>
                                </div>
                                <div className="text-right font-medium">Total: {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(currentItem.total)}</div>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                                <Button onClick={handleSaveItem}>
                                {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                                </Button>
                            </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        {state.errors?.items && <p className="text-destructive text-sm mt-2">{state.errors.items as string}</p>}
                        </div>
                </>
             )}
            <div>
              <h3 className="text-lg font-medium mb-2">Desglose de Rubros</h3>
               <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Auxiliar</TableHead>
                        <TableHead>Denominación</TableHead>
                        <TableHead>Detalle</TableHead>
                        <TableHead className="text-center">Cant.</TableHead>
                        <TableHead className="text-right">Precio Unit.</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>{item.accountId}</TableCell>
                          <TableCell>{item.name}</TableCell>
                          <TableCell>{item.detail}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                          <TableCell className="text-right">
                             <Button variant="ghost" size="icon" type="button" onClick={() => handleEditItem(index)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" type="button" onClick={() => removeItem(index)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Dialog open={isItemModalOpen} onOpenChange={setIsItemModalOpen}>
                <DialogTrigger asChild>
                   <Button variant="outline" size="sm" className="mt-4" type="button" onClick={() => { setEditingItemIndex(null); setCurrentItem(initialBudgetItem); setIsItemModalOpen(true); }}>
                        <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                    </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                     <div className="space-y-2">
                        <Label>Auxiliar</Label>
                        <Popover open={popoverOpen.code} onOpenChange={(open) => setPopoverOpen(p => ({...p, code: open}))}>
                           <PopoverTrigger asChild>
                              <Button variant="outline" role="combobox" className="w-full justify-between">
                                 {currentItem.accountId || "Seleccionar auxiliar..."}
                                 <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                               <Command>
                                 <CommandInput placeholder="Buscar auxiliar..." value={searchQuery} onValueChange={setSearchQuery} />
                                 <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                 <CommandList>
                                    {filteredAccounts.map(account => (
                                        <CommandItem key={account.id} value={account.id} onSelect={(value) => { handleItemChange('accountId', account.id); setPopoverOpen(p => ({...p, code: false})); }}>
                                            <Check className={cn("mr-2 h-4 w-4", currentItem.accountId === account.id ? "opacity-100" : "opacity-0")} />
                                            {account.id} - {account.name}
                                        </CommandItem>
                                    ))}
                                 </CommandList>
                               </Command>
                           </PopoverContent>
                        </Popover>
                    </div>
                     <div className="space-y-2">
                        <Label>Denominación</Label>
                         <Popover open={popoverOpen.name} onOpenChange={(open) => {
                                setPopoverOpen(p => ({...p, name: open}));
                                if (!open && searchQuery) {
                                    handleItemChange('name', searchQuery);
                                }
                            }}>
                           <PopoverTrigger asChild>
                              <Button variant="outline" role="combobox" className="w-full justify-between h-auto min-h-10 text-left whitespace-normal">
                                 <span className="truncate">{currentItem.name || "Seleccionar denominación..."}</span>
                                 <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                               <Command shouldFilter={false}>
                                 <CommandInput placeholder="Buscar o crear denominación..." value={searchQuery} onValueChange={setSearchQuery} />
                                 <CommandEmpty>No se encontró la cuenta. Puede crear una nueva.</CommandEmpty>
                                 <CommandList>
                                    {filteredAccounts.map(account => (
                                        <CommandItem key={account.name} value={account.name} onSelect={(value) => { handleItemChange('name', value); setSearchQuery(value); setPopoverOpen(p => ({...p, name: false})); }}>
                                            <Check className={cn("mr-2 h-4 w-4", currentItem.name === account.name ? "opacity-100" : "opacity-0")} />
                                            {account.name} ({account.id})
                                        </CommandItem>
                                    ))}
                                 </CommandList>
                               </Command>
                           </PopoverContent>
                        </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="item-detail">Detalle del Rubro</Label>
                      <Textarea id="item-detail" value={currentItem.detail} onChange={(e) => handleItemChange('detail', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="item-quantity">Cantidad</Label>
                        <Input id="item-quantity" type="number" value={currentItem.quantity} onChange={(e) => handleItemChange('quantity', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="item-unitPrice">Precio Unit. (DOP)</Label>
                        <Input id="item-unitPrice" type="number" value={currentItem.unitPrice} onChange={(e) => handleItemChange('unitPrice', e.target.value)} />
                      </div>
                    </div>
                    <div className="text-right font-medium">Total: {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(currentItem.total)}</div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                    <Button onClick={handleSaveItem}>
                      {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              {state.errors?.items && <p className="text-destructive text-sm mt-2">{state.errors.items as string}</p>}
            </div>

             {isOffSchedule && (
                <>
                <Separator />
                     <div className="text-center">
                        <div className="font-medium">Alcance</div>
                         <p className="text-sm italic text-muted-foreground mb-2">¿A qué población vamos a impactar, en qué área geográfica? 
¿Cuáles son los productos más importantes que vamos a generar [informes, listados, proyectos de ley, eventos, etc.]?</p>
                    </div>
                    <div>
                         <Textarea
                            id="alcance"
                            name="alcance"
                            placeholder="Describa el alcance del proyecto..."
                            rows={3}
                            defaultValue={request?.alcance}
                         />
                         {state.errors?.alcance && <p className="text-destructive text-sm mt-1">{state.errors.alcance as string}</p>}
                    </div>
                    <Separator />
                     <div className="text-center">
                        <div className="font-medium">Hitos y Cronograma</div>
                         <p className="text-sm italic text-muted-foreground mb-2">¿Cuáles son las actividades de mayor impacto que se ejecutarán en el marco de este proyecto? ¿Cuándo se ejecutarán?</p>
                    </div>
                    <div>
                        <div className="space-y-4">
                            <div className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2 items-center text-sm font-medium text-muted-foreground px-1">
                                <div>Actividad</div>
                                <div className="text-center">Fecha de Inicio</div>
                                <div className="text-center">Fecha de Finalización</div>
                                <div></div>
                            </div>
                            {milestones.map((milestone, index) => (
                                <div key={index} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2 items-start">
                                    <Textarea
                                        placeholder="Describir actividad o hito"
                                        value={milestone.activity}
                                        rows={1}
                                        className="resize-none overflow-hidden"
                                        onChange={(e) => {
                                            handleMilestoneChange(index, 'activity', e.target.value);
                                            handleAutoGrow(e);
                                        }}
                                    />
                                    <Input
                                        type="date"
                                        value={milestone.startDate}
                                        onChange={(e) => handleMilestoneChange(index, 'startDate', e.target.value)}
                                        className="text-center"
                                    />
                                    <Input
                                        type="date"
                                        value={milestone.endDate}
                                        onChange={(e) => handleMilestoneChange(index, 'endDate', e.target.value)}
                                        className="text-center"
                                    />
                                    <Button variant="ghost" size="icon" onClick={() => removeMilestone(index)} type="button">
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={addMilestone} className="mt-4" type="button">
                            <Plus className="mr-2 h-4 w-4" /> Añadir Hito
                        </Button>
                         {state.errors?.milestones && (
                            <div className="text-destructive text-sm mt-2">
                                {Array.isArray(state.errors.milestones) ? state.errors.milestones.map((error, i) => <div key={i}>{error}</div>) : state.errors.milestones}
                            </div>
                        )}
                    </div>
                    <Separator />
                    <div className="text-center">
                        <div className="font-medium">Estructura de Gobernabilidad</div>
                        <p className="text-sm italic text-muted-foreground mb-2">¿Con quién lo vamos a lograr?</p>
                    </div>
                    <div className="space-y-4">
                         <div className="space-y-2">
                           <Label htmlFor="responsable">Responsable</Label>
                           <p className="text-sm text-muted-foreground mb-1">¿Cuál es el área que estará ejecutando este proyecto?</p>
                           <Select name="responsable" defaultValue={request?.responsable}>
                               <SelectTrigger id="responsable">
                                   <SelectValue placeholder="Seleccione una opción" />
                               </SelectTrigger>
                               <SelectContent>
                                   {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
                               </SelectContent>
                           </Select>
                           {state.errors?.responsable && <p className="text-destructive text-sm mt-1">{state.errors.responsable as string}</p>}
                       </div>
                       <div className="space-y-2">
                           <Label htmlFor="supervisor">Supervisor</Label>
                           <p className="text-sm text-muted-foreground mb-1">¿Quién supervisa y reporta avances sobre este proyecto?</p>
                           <Select name="supervisor" defaultValue={request?.supervisor}>
                               <SelectTrigger id="supervisor">
                                   <SelectValue placeholder="Seleccione una opción" />
                               </SelectTrigger>
                               <SelectContent>
                                   {uniqueSupervisors.map(user => <SelectItem key={user.email} value={user.name}>{user.name}</SelectItem>)}
                               </SelectContent>
                           </Select>
                           {state.errors?.supervisor && <p className="text-destructive text-sm mt-1">{state.errors.supervisor as string}</p>}
                       </div>
                       <div className="space-y-2">
                           <Label htmlFor="areasInvolucradas">Áreas involucradas</Label>
                           <p className="text-sm text-muted-foreground mb-1">¿Qué otras áreas de la institución se involucran en este proyecto?</p>
                            <Input
                               id="areasInvolucradas"
                               name="areasInvolucradas"
                               placeholder="Liste otras áreas..."
                               defaultValue={request?.areasInvolucradas}
                           />
                           {state.errors?.areasInvolucradas && <p className="text-destructive text-sm mt-1">{state.errors.areasInvolucradas as string}</p>}
                       </div>
                    </div>
                </>
             )}
          </div>
          

          
             <div className="p-4 bg-muted rounded-lg text-right">
                <p className="text-sm font-medium">Monto Total Solicitado:</p>
                <p className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmount)}</p>
                {currentAvailableBudget !== null && !isOffSchedule && (
                    <>
                        <p className="text-sm font-medium mt-2">Presupuesto Disponible del Proyecto:</p>
                        <p className={`text-lg font-bold ${currentAvailableBudget < 0 ? 'text-destructive' : ''}`}>{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(currentAvailableBudget)}</p>
                    </>
                )}
             </div>
          

          {state.errors?.amount && (
             <Alert variant="destructive">
                <AlertTitle>Error de Presupuesto</AlertTitle>
                <AlertDescription>
                    {Array.isArray(state.errors.amount) ? state.errors.amount.join(', ') : state.errors.amount as string}
                </AlertDescription>
             </Alert>
          )}

          <div>
            <Label htmlFor="supportingDocumentation">
              Adjuntar Documentos de Soporte
            </Label>
            <Input
              id="supportingDocumentation"
              name="supportingDocumentation"
              type="file"
              multiple
              onChange={handleFileChange}
              className="pt-2"
            />
             <p className="text-sm text-muted-foreground mt-1">
              Puede seleccionar múltiples archivos. Si no selecciona nuevos archivos, se conservarán los existentes.
            </p>
            {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                    <p className="text-sm font-medium">Archivos seleccionados:</p>
                    <ul className="list-disc pl-5 text-sm text-muted-foreground">
                        {selectedFiles.map((file, index) => (
                           <li key={index} className="flex items-center gap-2">
                                <File className="size-4" />
                                <span>{file.name} ({Math.round(file.size / 1024)} KB)</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {isEditing && request.supportingDocumentationUrls.length > 0 && selectedFiles.length === 0 &&(
                 <div className="mt-2 space-y-2">
                    <p className="text-sm font-medium">Archivos adjuntos actuales:</p>
                     <ul className="list-disc pl-5 text-sm text-muted-foreground">
                        {request.supportingDocumentationUrls.map((url, index) => (
                            <li key={index} className="flex items-center gap-2">
                                <File className="size-4" />
                                <a href={url} target="_blank" rel="noreferrer noopener" className="hover:underline">{url.split('/').pop()}</a>
                            </li>
                        ))}
                    </ul>
                 </div>
            )}
          </div>
          
           {isEditing && (
            <div>
              <Label htmlFor="status">Acción / Cambiar Estado</Label>
               <Select name="status" defaultValue="En revisión">
                <SelectTrigger id="status">
                  <SelectValue placeholder="Seleccione una acción" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="En revisión">
                    <div className="flex items-center gap-2">
                      <Send className="size-4" /> Reenviar para Revisión
                    </div>
                  </SelectItem>
                  <SelectItem value="Archived">
                    <div className="flex items-center gap-2">
                       <Archive className="size-4" /> Archivar Solicitud
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

        </CardContent>
        <CardFooter>
            <Button type="submit">
                <Save className="mr-2" />
                {isEditing ? 'Guardar Cambios y Reenviar' : 'Enviar Solicitud'}
            </Button>
        </CardFooter>
      </Card>
    </form>
    </TooltipProvider>
  );
}

    

    

    