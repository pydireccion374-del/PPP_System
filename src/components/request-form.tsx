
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
import { File, Plus, Save, Trash2, AlertTriangle, Archive, Send, Check, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { areas, areaDetails, getRequests, getProjectsByArea, getCurrentUser, projects as allProjects } from '@/lib/data';
import type { Area, BudgetItem, Project, BudgetRequest, AccountingAccount, MilestoneItem, User } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ChevronsUpDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { Calendar } from "@/components/ui/calendar"
import { format, addDays } from "date-fns"
import { DateRange } from "react-day-picker"
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';


const initialState = {
  errors: {},
};

// Lazy load the accounting accounts
const getAccountingAccounts = async (): Promise<AccountingAccount[]> => {
    const dataModule = await import('@/lib/data');
    return dataModule.accountingAccounts;
};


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
  
  // Robust initialization for projects and selectedProject
  const initialProjects = isEditing && request?.area ? getProjectsByArea(request.area) : [];
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  
  const initialSelectedProject = isEditing && request?.proyecto && initialProjects.length > 0
    ? initialProjects.find(p => p.name === request.proyecto) || null
    : null;
  const [selectedProject, setSelectedProject] = useState<Project | null>(initialSelectedProject);

  const [items, setItems] = useState<BudgetItem[]>(request?.items || [{ accountId: '', name: '', detail: '', quantity: 1, total: 0, unitPrice: 0 }]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(request?.milestones || [{ activity: '', startDate: '', endDate: '' }]);
  const [totalAmount, setTotalAmount] = useState(request?.amount || 0);
  const [availableProjectBudget, setAvailableProjectBudget] = useState<number | null>(null);
  const [committedProjectBudget, setCommittedProjectBudget] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const [date, setDate] = useState<DateRange | undefined>({
    from: request?.startDate ? new Date(request.startDate) : undefined,
    to: request?.endDate ? new Date(request.endDate) : undefined,
  });

  const [popoverCodeOpen, setPopoverCodeOpen] = useState<boolean[]>(items.map(() => false));
  const [searchCodeQueries, setSearchCodeQueries] = useState<string[]>(items.map(() => ''));

  const [popoverNameOpen, setPopoverNameOpen] = useState<boolean[]>(items.map(() => false));
  const [searchNameQueries, setSearchNameQueries] = useState<string[]>(items.map(() => ''));

  const [poaProductPopoverOpen, setPoaProductPopoverOpen] = useState(false);
  const [selectedPoaProduct, setSelectedPoaProduct] = useState(request?.poaProduct || '');
  const [searchPoaQuery, setSearchPoaQuery] = useState('');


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
      // If we are not editing, or if the new area doesn't have the previously selected project, reset it.
      if (!isEditing || (isEditing && request?.area !== selectedArea)) {
        setSelectedProject(null);
      }
    } else {
      setProjects([]);
      setSelectedProject(null);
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
        setCommittedProjectBudget(committed);
    } else {
        setAvailableProjectBudget(null);
        setCommittedProjectBudget(null);
    }
  }, [selectedProject, request?.id, items]);


  const hasAssignedBudget = !selectedProject || (selectedProject && selectedProject.assignedAmount != null && availableProjectBudget != null && availableProjectBudget >= 0);
  
  useEffect(() => {
    setShowNoFundsAlert(!!selectedProject && (!hasAssignedBudget || (availableProjectBudget !== null && availableProjectBudget <= 0)));
  }, [availableProjectBudget, selectedProject, hasAssignedBudget]);
  
  const [showNoFundsAlert, setShowNoFundsAlert] = useState(false);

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

 const handleItemChange = (index: number, field: keyof BudgetItem, value: string | number) => {
    const newItems = [...items];
    const item = { ...newItems[index] };
    
    if (typeof value === 'string' || typeof value === 'number') {
        (item as any)[field] = value;
    }
    
    if (field === 'accountId') {
        const account = accountingAccounts.find(acc => acc.id === value);
        item.name = account ? account.name : '';
    }

    if (field === 'name') {
        const account = accountingAccounts.find(acc => acc.name === value);
        item.accountId = account ? account.id : '';
    }

    if (field === 'quantity' || field === 'unitPrice') {
        let numValue = Number(value) || 0;
        if(field === 'unitPrice'){
            numValue = Math.floor(numValue);
        }
        if (field === 'quantity') item.quantity = numValue;
        if (field === 'unitPrice') item.unitPrice = numValue;
    }

    item.total = item.quantity * item.unitPrice;
    newItems[index] = item;
    setItems(newItems);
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
    const project = projects.find(p => p.name === projectName) || null;
    setSelectedProject(project);
  }

  const addItem = () => {
    setItems([...items, { accountId: '', name: '', detail: '', quantity: 1, total: 0, unitPrice: 0 }]);
    setPopoverCodeOpen(prev => [...prev, false]);
    setSearchCodeQueries(prev => [...prev, '']);
    setPopoverNameOpen(prev => [...prev, false]);
    setSearchNameQueries(prev => [...prev, '']);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
    setPopoverCodeOpen(popoverCodeOpen.filter((_, i) => i !== index));
    setSearchCodeQueries(searchCodeQueries.filter((_, i) => i !== index));
    setPopoverNameOpen(popoverNameOpen.filter((_, i) => i !== index));
    setSearchNameQueries(searchNameQueries.filter((_, i) => i !== index));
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

  const togglePopover = (type: 'code' | 'name', index: number, open: boolean) => {
      if (type === 'code') {
          const newPopoverOpen = items.map(() => false);
          newPopoverOpen[index] = open;
          setPopoverCodeOpen(newPopoverOpen);
          if (!open) {
            handleSearchQueryChange('code', index, '');
          }
      } else {
          const newPopoverOpen = items.map(() => false);
          newPopoverOpen[index] = open;
          setPopoverNameOpen(newPopoverOpen);
          if (!open) {
            handleSearchQueryChange('name', index, '');
          }
      }
  };

  const handleSearchQueryChange = (type: 'code' | 'name', index: number, query: string) => {
    if (type === 'code') {
        const newQueries = [...searchCodeQueries];
        newQueries[index] = query;
        setSearchCodeQueries(newQueries);
    } else {
        const newQueries = [...searchNameQueries];
        newQueries[index] = query;
        setSearchNameQueries(newQueries);
    }
  }

  const currentAvailableBudget = availableProjectBudget !== null ? availableProjectBudget - totalAmount : null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      description: (
        <div className="flex items-center gap-2">
          <Check className="size-4" />
          <span>Copiado al portapapeles.</span>
        </div>
      ),
    });
  };

  const filteredPoaProducts = searchPoaQuery === ''
    ? allProjects
    : allProjects.filter(p => p.name.toLowerCase().includes(searchPoaQuery.toLowerCase()));

  return (
    <TooltipProvider>
    <form action={dispatchFormAction}>
      {isEditing && <input type="hidden" name="requestId" value={request.id} />}
       <input type="hidden" name="startDate" value={date?.from?.toISOString() || ''} />
       <input type="hidden" name="endDate" value={date?.to?.toISOString() || ''} />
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
               {state.errors?.area && <p className="text-destructive text-sm mt-1">{state.errors.area}</p>}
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
                        {state.errors?.projectName && <p className="text-destructive text-sm mt-1">{state.errors.projectName}</p>}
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
                                                        setSelectedPoaProduct(currentValue === selectedPoaProduct.toLowerCase() ? '' : project.name);
                                                        setPoaProductPopoverOpen(false);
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
                        {state.errors?.poaProduct && <p className="text-destructive text-sm mt-1">{state.errors.poaProduct}</p>}
                    </div>
                </>
            ) : (
                selectedArea && (
                <div>
                    <Label htmlFor="proyecto">Proyecto (Requerido)</Label>
                    <Select name="proyecto" required onValueChange={handleProjectChange} value={selectedProject?.name}>
                        <SelectTrigger id="proyecto">
                        <SelectValue placeholder="Seleccione un proyecto (Requerido)" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map(project => <SelectItem key={project.id} value={project.name}>{project.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     {state.errors?.proyecto && <p className="text-destructive text-sm mt-1">{state.errors.proyecto}</p>}
                </div>
                )
            )}


            <div className="md:col-span-2">
                <Label htmlFor="date">Período de Ejecución (Requerido)</Label>
                <Popover>
                <PopoverTrigger asChild>
                    <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                    )}
                    >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                        date.to ? (
                        <>
                            {format(date.from, "LLL dd, y")} -{" "}
                            {format(date.to, "LLL dd, y")}
                        </>
                        ) : (
                        format(date.from, "LLL dd, y")
                        )
                    ) : (
                        <span>Seleccione un rango de fechas</span>
                    )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start" side="bottom">
                    <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                    />
                </PopoverContent>
                </Popover>
                 {(state.errors?.startDate || state.errors?.endDate) && <p className="text-destructive text-sm mt-1">{ (state.errors.startDate || state.errors.endDate) as any }</p>}
            </div>
            {showNoFundsAlert && !isOffSchedule && (
                <div className="md:col-span-2">
                    <Alert variant="warning">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Sin Fondos Disponibles</AlertTitle>
                        <AlertDescription>
                            El proyecto seleccionado no tiene un presupuesto asignado o no tiene fondos disponibles. No podrá enviar la solicitud hasta que seleccione un proyecto con presupuesto.
                        </AlertDescription>
                    </Alert>
                </div>
            )}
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
                        <Label htmlFor="antecedentes">Antecedentes</Label>
                        <Textarea
                            id="antecedentes"
                            name="antecedentes"
                            placeholder="¿Qué se ha hecho anteriormente con relación a este tema?"
                            rows={3}
                            defaultValue={request?.antecedentes}
                         />
                         {state.errors?.antecedentes && <p className="text-destructive text-sm mt-1">{state.errors.antecedentes}</p>}
                    </div>
                    <div>
                      <Label htmlFor="vinculacionPPP">Vinculación a otros PPP</Label>
                      <Textarea
                        id="vinculacionPPP"
                        name="vinculacionPPP"
                        placeholder="¿Cómo se alinea este proyecto a los Objetivos de Desarrollo Sostenibles (ODS), Estrategia Nacional de Desarrollo (END), Plan de Gobierno, Plan Nacional Plurianual del Sectorial Público (PNPSP), Plan Estratégico Institucional (PEI) u otra política pública vigente?"
                        rows={3}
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
                      <Label htmlFor="general">General</Label>
                      <Textarea
                        id="general"
                        name="general"
                        placeholder="¿Cuál es la finalidad última de este proyecto?"
                        rows={3}
                        defaultValue={request?.general}
                      />
                       {state.errors?.general && <p className="text-destructive text-sm mt-1">{state.errors.general as string}</p>}
                    </div>
                    <div>
                      <Label htmlFor="especificos">Específicos</Label>
                      <Textarea
                        id="especificos"
                        name="especificos"
                        placeholder="¿Cuáles son las metas concretas y medibles que se pretenden alcanzar?"
                        rows={3}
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
                        <Label htmlFor="actividades">Actividades</Label>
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
                        <Label htmlFor="modeloIntervencion">Modelo de Intervención</Label>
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
                        <h3 className="text-lg font-medium mb-2">Rubros del Presupuesto</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-[1.5fr_2fr_2fr_1fr_1.2fr_1.4fr_auto] gap-2 items-center text-sm font-medium text-muted-foreground px-1">
                            <div>Auxiliar</div>
                            <div>Denominación</div>
                            <div>Detalle del Rubro</div>
                            <div className="text-center">Cantidad</div>
                            <div className="text-right">Precio Unit. (DOP)</div>
                            <div className="text-right">Total</div>
                            <div></div>
                            </div>
                            {accountsLoading && (
                                <div className="flex items-center gap-2 text-muted-foreground p-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Cargando cuentas...</span>
                                </div>
                            )}
                            {!accountsLoading && items.map((item, index) => {
                                const codeQuery = searchCodeQueries[index]?.toLowerCase() ?? '';
                                const filteredCodeAccounts = (() => {
                                    if (!codeQuery) return accountingAccounts;
                                    const exactMatch = accountingAccounts.find(a => a.id.toLowerCase() === codeQuery);
                                    if (exactMatch) return [exactMatch];
                                    return accountingAccounts.filter(account => 
                                        account.id.toLowerCase().includes(codeQuery) ||
                                        account.name.toLowerCase().includes(codeQuery)
                                    );
                                })();

                                const nameQuery = searchNameQueries[index]?.toLowerCase() ?? '';
                                const filteredNameAccounts = (() => {
                                    if (!nameQuery) return accountingAccounts;
                                    const exactMatch = accountingAccounts.find(a => a.name.toLowerCase() === nameQuery);
                                    if (exactMatch) return [exactMatch];
                                    return accountingAccounts.filter(account => 
                                        account.name.toLowerCase().includes(nameQuery) ||
                                        account.id.toLowerCase().includes(nameQuery)
                                    );
                                })();


                                return (
                                <div key={index} className="grid grid-cols-[1.5fr_2fr_2fr_1fr_1.2fr_1.4fr_auto] gap-2 items-start">
                                    <Popover open={popoverCodeOpen[index]} onOpenChange={(open) => togglePopover('code', index, open)}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    aria-expanded={popoverCodeOpen[index]}
                                                    className="w-full justify-between"
                                                    onClick={() => item.accountId && copyToClipboard(item.accountId)}
                                                    disabled={accountsLoading}
                                                    >
                                                    <span className="truncate">
                                                        {item.accountId || "Seleccione"}
                                                    </span>
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                            </TooltipTrigger>
                                            {item.accountId && (
                                                <TooltipContent>
                                                    <p>{item.accountId}</p>
                                                </TooltipContent>
                                            )}
                                        </Tooltip>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command shouldFilter={false}>
                                            <CommandInput 
                                                placeholder="Buscar auxiliar o nombre..." 
                                                value={searchCodeQueries[index]}
                                                onValueChange={(query) => handleSearchQueryChange('code', index, query)}
                                            />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                            <CommandGroup>
                                                {filteredCodeAccounts.map((account) => (
                                                <CommandItem
                                                    key={account.id}
                                                    value={account.id}
                                                    onSelect={() => {
                                                        handleItemChange(index, 'accountId', account.id);
                                                        togglePopover('code', index, false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${item.accountId === account.id ? "opacity-100" : "opacity-0"}`}
                                                    />
                                                    <div className='flex flex-col'>
                                                    <span className='font-bold'>{account.id}</span>
                                                    <span className='text-xs text-muted-foreground'>{account.name}</span>
                                                    </div>
                                                </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    
                                    <Popover open={popoverNameOpen[index]} onOpenChange={(open) => togglePopover('name', index, open)}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={popoverNameOpen[index]}
                                                className="w-full justify-between text-left h-auto"
                                                disabled={accountsLoading}
                                                >
                                                <span className="truncate">{item.name || "Seleccione"}</span>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{item.name}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command shouldFilter={false}>
                                            <CommandInput 
                                                placeholder="Buscar nombre o auxiliar..." 
                                                value={searchNameQueries[index]}
                                                onValueChange={(query) => handleSearchQueryChange('name', index, query)}
                                            />
                                            <CommandEmpty>No se encontró la denominación.</CommandEmpty>
                                            <CommandList>
                                            <CommandGroup>
                                                {filteredNameAccounts.map((account) => (
                                                <CommandItem
                                                    key={account.id}
                                                    value={account.name}
                                                    onSelect={() => {
                                                        handleItemChange(index, 'name', account.name);
                                                        togglePopover('name', index, false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${item.name === account.name ? "opacity-100" : "opacity-0"}`}
                                                    />
                                                    <div className='flex flex-col'>
                                                    <span className='font-bold'>{account.name}</span>
                                                    <span className='text-xs text-muted-foreground'>{account.id}</span>
                                                    </div>
                                                </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>

                                    
                                    <Textarea
                                        placeholder="Detalle del Rubro"
                                        value={item.detail || ''}
                                        rows={1}
                                        className="resize-none overflow-hidden"
                                        onChange={(e) => {
                                            handleItemChange(index, 'detail', e.target.value);
                                            handleAutoGrow(e);
                                        }}
                                        disabled={accountsLoading}
                                    />

                                    <Input 
                                        type="number" 
                                        placeholder="Cantidad" 
                                        value={item.quantity} 
                                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                        min="1"
                                        required
                                        className="text-center"
                                        disabled={accountsLoading}
                                    />
                                    <Input 
                                        type="number" 
                                        placeholder="Precio Unit. (DOP)" 
                                        value={item.unitPrice} 
                                        onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                        min="1"
                                        step="1"
                                        required
                                        className="text-right"
                                        disabled={accountsLoading}
                                    />
                                    <div className="text-right font-medium pt-2">
                                        {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeItem(index)} type="button" disabled={accountsLoading}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            )})}
                        </div>
                        <Button variant="outline" size="sm" onClick={addItem} className="mt-4" type="button" disabled={accountsLoading}>
                            <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                        </Button>
                        {state.errors?.items && (
                            <div className="text-destructive text-sm mt-2">
                                {Array.isArray(state.errors.items) ? state.errors.items.map((error, i) => <div key={i}>{error}</div>) : state.errors.items}
                            </div>
                        )}
                    </div>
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
                         {state.errors?.alcance && <p className="text-destructive text-sm mt-1">{state.errors.alcance}</p>}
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
                        <div>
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
                        <div>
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
                        <div>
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
                        {state.errors?.justification && <p className="text-destructive text-sm mt-1">{state.errors.justification}</p>}
                    </div>
                     {isOffSchedule && (
                         <div>
                            <Label htmlFor="antecedentes">Antecedentes</Label>
                            <Textarea
                            id="antecedentes"
                            name="antecedentes"
                            placeholder="¿Qué se ha hecho anteriormente con relación a este tema?"
                            rows={3}
                            defaultValue={request?.antecedentes}
                            />
                            {state.errors?.antecedentes && <p className="text-destructive text-sm mt-1">{state.errors.antecedentes}</p>}
                        </div>
                    )}
                    <div>
                        <h3 className="text-lg font-medium mb-2">Rubros del Presupuesto</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-[1.5fr_2fr_2fr_1fr_1.2fr_1.4fr_auto] gap-2 items-center text-sm font-medium text-muted-foreground px-1">
                            <div>Auxiliar</div>
                            <div>Denominación</div>
                            <div>Detalle del Rubro</div>
                            <div className="text-center">Cantidad</div>
                            <div className="text-right">Precio Unit. (DOP)</div>
                            <div className="text-right">Total</div>
                            <div></div>
                            </div>
                            {accountsLoading && (
                                <div className="flex items-center gap-2 text-muted-foreground p-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Cargando cuentas...</span>
                                </div>
                            )}
                            {!accountsLoading && items.map((item, index) => {
                                const codeQuery = searchCodeQueries[index]?.toLowerCase() ?? '';
                                const filteredCodeAccounts = (() => {
                                    if (!codeQuery) return accountingAccounts;
                                    const exactMatch = accountingAccounts.find(a => a.id.toLowerCase() === codeQuery);
                                    if (exactMatch) return [exactMatch];
                                    return accountingAccounts.filter(account => 
                                        account.id.toLowerCase().includes(codeQuery) ||
                                        account.name.toLowerCase().includes(codeQuery)
                                    );
                                })();

                                const nameQuery = searchNameQueries[index]?.toLowerCase() ?? '';
                                const filteredNameAccounts = (() => {
                                    if (!nameQuery) return accountingAccounts;
                                    const exactMatch = accountingAccounts.find(a => a.name.toLowerCase() === nameQuery);
                                    if (exactMatch) return [exactMatch];
                                    return accountingAccounts.filter(account => 
                                        account.name.toLowerCase().includes(nameQuery) ||
                                        account.id.toLowerCase().includes(nameQuery)
                                    );
                                })();


                                return (
                                <div key={index} className="grid grid-cols-[1.5fr_2fr_2fr_1fr_1.2fr_1.4fr_auto] gap-2 items-start">
                                    <Popover open={popoverCodeOpen[index]} onOpenChange={(open) => togglePopover('code', index, open)}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    aria-expanded={popoverCodeOpen[index]}
                                                    className="w-full justify-between"
                                                    onClick={() => item.accountId && copyToClipboard(item.accountId)}
                                                    disabled={accountsLoading}
                                                    >
                                                    <span className="truncate">
                                                        {item.accountId || "Seleccione"}
                                                    </span>
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                            </TooltipTrigger>
                                            {item.accountId && (
                                                <TooltipContent>
                                                    <p>{item.accountId}</p>
                                                </TooltipContent>
                                            )}
                                        </Tooltip>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command shouldFilter={false}>
                                            <CommandInput 
                                                placeholder="Buscar auxiliar o nombre..." 
                                                value={searchCodeQueries[index]}
                                                onValueChange={(query) => handleSearchQueryChange('code', index, query)}
                                            />
                                            <CommandEmpty>No se encontró la cuenta.</CommandEmpty>
                                            <CommandList>
                                            <CommandGroup>
                                                {filteredCodeAccounts.map((account) => (
                                                <CommandItem
                                                    key={account.id}
                                                    value={account.id}
                                                    onSelect={() => {
                                                        handleItemChange(index, 'accountId', account.id);
                                                        togglePopover('code', index, false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${item.accountId === account.id ? "opacity-100" : "opacity-0"}`}
                                                    />
                                                    <div className='flex flex-col'>
                                                    <span className='font-bold'>{account.id}</span>
                                                    <span className='text-xs text-muted-foreground'>{account.name}</span>
                                                    </div>
                                                </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    
                                    <Popover open={popoverNameOpen[index]} onOpenChange={(open) => togglePopover('name', index, open)}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={popoverNameOpen[index]}
                                                className="w-full justify-between text-left h-auto"
                                                disabled={accountsLoading}
                                                >
                                                <span className="truncate">{item.name || "Seleccione"}</span>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{item.name}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command shouldFilter={false}>
                                            <CommandInput 
                                                placeholder="Buscar nombre o auxiliar..." 
                                                value={searchNameQueries[index]}
                                                onValueChange={(query) => handleSearchQueryChange('name', index, query)}
                                            />
                                            <CommandEmpty>No se encontró la denominación.</CommandEmpty>
                                            <CommandList>
                                            <CommandGroup>
                                                {filteredNameAccounts.map((account) => (
                                                <CommandItem
                                                    key={account.id}
                                                    value={account.name}
                                                    onSelect={() => {
                                                        handleItemChange(index, 'name', account.name);
                                                        togglePopover('name', index, false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${item.name === account.name ? "opacity-100" : "opacity-0"}`}
                                                    />
                                                    <div className='flex flex-col'>
                                                    <span className='font-bold'>{account.name}</span>
                                                    <span className='text-xs text-muted-foreground'>{account.id}</span>
                                                    </div>
                                                </CommandItem>
                                                ))}
                                            </CommandGroup>
                                            </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>

                                    
                                    <Textarea
                                        placeholder="Detalle del Rubro"
                                        value={item.detail || ''}
                                        rows={1}
                                        className="resize-none overflow-hidden"
                                        onChange={(e) => {
                                            handleItemChange(index, 'detail', e.target.value);
                                            handleAutoGrow(e);
                                        }}
                                        disabled={accountsLoading}
                                    />

                                    <Input 
                                        type="number" 
                                        placeholder="Cantidad" 
                                        value={item.quantity} 
                                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                        min="1"
                                        required
                                        className="text-center"
                                        disabled={accountsLoading}
                                    />
                                    <Input 
                                        type="number" 
                                        placeholder="Precio Unit. (DOP)" 
                                        value={item.unitPrice} 
                                        onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                        min="1"
                                        step="1"
                                        required
                                        className="text-right"
                                        disabled={accountsLoading}
                                    />
                                    <div className="text-right font-medium pt-2">
                                        {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeItem(index)} type="button" disabled={accountsLoading}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            )})}
                        </div>
                        <Button variant="outline" size="sm" onClick={addItem} className="mt-4" type="button" disabled={accountsLoading}>
                            <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                        </Button>
                        {state.errors?.items && (
                            <div className="text-destructive text-sm mt-2">
                                {Array.isArray(state.errors.items) ? state.errors.items.map((error, i) => <div key={i}>{error}</div>) : state.errors.items}
                            </div>
                        )}
                    </div>
                </>
             )}
          </div>
          

          {selectedArea && (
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
          )}

          {currentAvailableBudget !== null && currentAvailableBudget < 0 && !isOffSchedule && (
             <Alert variant="destructive">
                <AlertTitle>Error: Presupuesto Excedido</AlertTitle>
                <AlertDescription>
                    El monto solicitado excede el presupuesto disponible para este proyecto.
                </AlertDescription>
             </Alert>
          )}

          {state.errors?.amount && (
             <Alert variant="destructive">
                <AlertTitle>Error de Presupuesto</AlertTitle>
                <AlertDescription>
                    {Array.isArray(state.errors.amount) ? state.errors.amount.join(', ') : state.errors.amount}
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
          <Button type="submit" disabled={(!isOffSchedule && currentAvailableBudget !== null && currentAvailableBudget < 0) || accountsLoading || (!isOffSchedule && !hasAssignedBudget)}>
            {accountsLoading ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
            {isEditing ? 'Guardar Cambios y Reenviar' : 'Enviar Solicitud'}
          </Button>
        </CardFooter>
      </Card>
    </form>
    </TooltipProvider>
  );
}

    