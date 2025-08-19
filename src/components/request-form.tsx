
'use client';

import React, { useActionState, useEffect, useMemo, useState } from 'react';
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
import { File, Plus, Save, Trash2, AlertTriangle, Archive, Send, Check, Edit, User as UserIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAreas, getRequests, getProjects } from '@/lib/data';
import type { AreaDetails, BudgetItem, Project, BudgetRequest, AccountingAccount, User } from '@/lib/types';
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
import { Skeleton } from './ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { users as allUsersData } from '@/scripts/seed-firestore';
import { useSearchParams } from 'next/navigation';

const initialState = {
  errors: {},
};

// Lazy load the accounting accounts
const getAccountingAccounts = async (): Promise<AccountingAccount[]> => {
    const dataModule = await import('@/lib/data');
    return dataModule.accountingAccounts;
};

const initialBudgetItem: BudgetItem = { accountId: '', name: '', detail: '', quantity: 1, unitPrice: 0, total: 0 };


export function RequestForm({ request, currentUser, manager: managerProp }: { request?: BudgetRequest, currentUser: User | null; manager?: User | null }) {
  const searchParams = useSearchParams();
  const areaFromQuery = searchParams.get('area');

  const isEditing = !!request;
  const formAction = isEditing ? updateRequest : createRequest;
  const [state, dispatchFormAction] = useActionState(formAction, initialState);
  const { toast } = useToast();

  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [accountingAccounts, setAccountingAccounts] = useState<AccountingAccount[]>([]);
  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [userArea, setUserArea] = useState<AreaDetails | null>(null);
  
  const [selectedAreaDetails, setSelectedAreaDetails] = useState<AreaDetails | null>(null);
  const [manager, setManager] = useState<User | null>(managerProp || null);

  const initialSelectedProject = isEditing && request?.proyecto
    ? allProjects.find(p => p.name === request.proyecto) || null
    : null;
  const [selectedProject, setSelectedProject] = useState<Project | null>(initialSelectedProject);

  const [items, setItems] = useState<BudgetItem[]>(request?.items || []);
  const [totalAmount, setTotalAmount] = useState(request?.amount || 0);
  const [availableProjectBudget, setAvailableProjectBudget] = useState<number | null>(null);
  const [committedProjectBudget, setCommittedProjectBudget] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // State for the item modal
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const [accountIdPopoverOpen, setAccountIdPopoverOpen] = useState(false);
  const [namePopoverOpen, setNamePopoverOpen] = useState(false);
  
  // States for controlled inputs
  const [justification, setJustification] = useState(request?.justification || '');
  const [startDate, setStartDate] = useState(request?.startDate ? format(new Date(request.startDate), 'yyyy-MM-dd') : '');
  const [endDate, setEndDate] = useState(request?.endDate ? format(new Date(request.endDate), 'yyyy-MM-dd') : '');
  const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
    async function loadInitialData() {
        setIsLoading(true);
        const [accounts, areaList, projects] = await Promise.all([
          getAccountingAccounts(),
          getAreas(),
          getProjects()
        ]);
        setAccountingAccounts(accounts);
        setAreas(areaList);
        setAllProjects(projects);
        setAllUsers(allUsersData);
        
        let initialArea: AreaDetails | undefined;
        if (request) {
            initialArea = areaList.find(a => a.name === request.area);
        } else if (areaFromQuery) {
            initialArea = areaList.find(a => a.name === areaFromQuery);
        } else if (currentUser && currentUser.role !== 'admin') {
            initialArea = areaList.find(a => a.managerEmail === currentUser.email);
            if (initialArea) setUserArea(initialArea);
        }
        setSelectedAreaDetails(initialArea || null);

        if (isEditing && request?.proyecto) {
          const project = projects.find(p => p.name === request.proyecto) || null;
          setSelectedProject(project);
        }

        setIsLoading(false);
    }
    loadInitialData();
  }, [currentUser, request, areaFromQuery, isEditing]);

  useEffect(() => {
    if (selectedAreaDetails) {
        const foundManager = allUsers.find(u => u.email === selectedAreaDetails.managerEmail);
        setManager(foundManager || null);
    } else {
        setManager(null);
    }
  }, [selectedAreaDetails, allUsers]);

  const projects = useMemo(() => {
    if (selectedAreaDetails) {
      return allProjects.filter(p => p.area === selectedAreaDetails.name);
    }
    return [];
  }, [selectedAreaDetails, allProjects]);


  useEffect(() => {
    const calculateBudget = async () => {
        if (selectedProject?.assignedAmount != null) {
            const allRequests = await getRequests();
            const committedBudget = allRequests
                .filter(r => r.proyecto === selectedProject.name && (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') && r.id !== request?.id)
                .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
            const available = selectedProject.assignedAmount - committedBudget;
            setAvailableProjectBudget(available);
            setCommittedProjectBudget(committedBudget);
        } else {
            setAvailableProjectBudget(null);
            setCommittedProjectBudget(null);
        }
    };
    calculateBudget();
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
  
  const validateItem = (item: BudgetItem) => {
    const errors: Record<string, string | null> = {};
    if (!item.name?.trim()) {
      errors.name = 'La denominación es requerida.';
    }
    if (!item.detail?.trim()) {
      errors.detail = 'El detalle es requerido.';
    }
    if (isNaN(item.quantity) || item.quantity < 1) {
      errors.quantity = 'La cantidad debe ser al menos 1.';
    }
    if (isNaN(item.unitPrice) || item.unitPrice < 1) {
        errors.unitPrice = 'El precio unitario debe ser al menos 1.';
    }
    setItemErrors(errors);
    return Object.values(errors).every(v => v === null);
  };
  
  useEffect(() => {
    validateItem(currentItem);
  }, [currentItem]);


 const handleItemChange = (field: keyof BudgetItem, value: string | number) => {
    let updatedItem = {...currentItem, [field]: value};
    
    if (field === 'accountId') {
        const account = accountingAccounts.find(acc => acc.id === value);
        if (account) {
            updatedItem.name = account.name;
        }
    }

    if (field === 'name') {
        const account = accountingAccounts.find(acc => acc.name === value);
        if (account) { 
            updatedItem.accountId = account.id;
        }
    }

    if (field === 'quantity' || field === 'unitPrice') {
        if(field === 'quantity') updatedItem.quantity = Number(value) || 0;
        if(field === 'unitPrice') updatedItem.unitPrice = Number(value) || 0;
    }

    updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
    setCurrentItem(updatedItem);
  };
  

  const handleProjectChange = (projectName: string) => {
    const project = allProjects.find(p => p.name === projectName) || null;
    setSelectedProject(project);
  }
  
  const handleSaveItem = () => {
    if (!validateItem(currentItem)) return;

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files));
    }
  };
      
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

  const isAreaSelectionDisabled = (currentUser?.role !== 'admin' && !!userArea) || !!areaFromQuery;

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full" />
            </CardContent>
            <CardFooter>
                 <Skeleton className="h-10 w-32" />
            </CardFooter>
        </Card>
    );
  }

  return (
    <TooltipProvider>
    <form action={dispatchFormAction}>
      {isEditing && <input type="hidden" name="requestId" value={request.id} />}
      {managerProp && <input type="hidden" name="actingAsUserEmail" value={managerProp.email} />}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">
            {isEditing 
                ? 'Modificar Solicitud de Presupuesto' 
                : 'Nueva Solicitud de Presupuesto'}
          </CardTitle>
          <CardDescription>
            {isEditing 
                ? `Ajuste los detalles de la solicitud y vuelva a enviarla. (Usuario: ${currentUser?.name})` 
                : `Complete el siguiente formulario para enviar una nueva solicitud de presupuesto. (Usuario: ${currentUser?.name})`}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="area">Área Solicitante</Label>
              {isAreaSelectionDisabled && selectedAreaDetails && (
                <input type="hidden" name="area" value={selectedAreaDetails.name} />
              )}
              <Select 
                name="area" 
                required 
                onValueChange={(value: string) => {
                    const area = areas.find(a => a.name === value);
                    setSelectedAreaDetails(area || null);
                    setSelectedProject(null);
                }} 
                value={selectedAreaDetails?.name || ''}
                disabled={isAreaSelectionDisabled}
              >
                <SelectTrigger id="area">
                  <SelectValue placeholder="Seleccione un área" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map(area => <SelectItem key={area.name} value={area.name}>{area.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {state.errors?.area && <p className="text-destructive text-sm mt-1">{state.errors.area as string}</p>}
               {manager && (
                  <Card className="mt-2">
                      <CardContent className="p-3 flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={manager.avatarUrl} alt={manager.name} />
                                <AvatarFallback>{manager.name.slice(0,2)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-semibold">{manager.name}</p>
                                <p className="text-xs text-muted-foreground">{manager.email}</p>
                            </div>
                      </CardContent>
                  </Card>
                )}
            </div>

            <div className="space-y-2">
                <Label htmlFor="proyecto">Proyecto (Requerido)</Label>
                <Select name="proyecto" required onValueChange={handleProjectChange} value={selectedProject?.name || ''}>
                    <SelectTrigger id="proyecto" disabled={!selectedAreaDetails}>
                    <SelectValue placeholder="Seleccione un proyecto" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map(project => <SelectItem key={project.id} value={project.name}>{project.name}</SelectItem>)}
                    </SelectContent>
                </Select>
                 {state.errors?.proyecto && <p className="text-destructive text-sm mt-1">{state.errors.proyecto as string}</p>}
                 {selectedAreaDetails && selectedProject && (
                    <div className="mt-2">
                    {selectedProject.assignedAmount != null ? (
                        <div className="p-4 bg-muted rounded-lg col-span-1">
                            <h4 className="font-semibold text-sm">Información del Proyecto</h4>
                            <p className="text-sm">Presupuesto Asignado: <span className="font-normal">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(selectedProject.assignedAmount!)}</span></p>
                            {committedProjectBudget !== null && (
                             <p className="text-sm">Presupuesto Comprometido: <span className={cn('font-bold', committedProjectBudget > 0 && 'text-yellow-600')}>{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(committedProjectBudget)}</span></p>
                            )}
                            {availableProjectBudget !== null && (
                             <p className="text-sm">Presupuesto Disponible: <span className={cn('font-bold', availableProjectBudget > 0 ? 'text-green-600' : 'text-destructive')}>{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableProjectBudget)}</span></p>
                            )}
                        </div>
                    ) : null}
                    </div>
                )}
            </div>


            <div className="md:col-span-2 grid md:grid-cols-2 gap-4">
               <div>
                  <Label htmlFor="startDate">Fecha de Inicio</Label>
                   <Input type="date" id="startDate" name="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                   {state.errors?.startDate && <p className="text-destructive text-sm mt-1">{state.errors.startDate as string}</p>}
                </div>
                 <div>
                    <Label htmlFor="endDate">Fecha de Finalización</Label>
                    <Input type="date" id="endDate" name="endDate" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                    {state.errors?.endDate && <p className="text-destructive text-sm mt-1">{state.errors.endDate as string}</p>}
                </div>
            </div>

          </div>
          
          <input type="hidden" name="amount" value={totalAmount} />
          <input type="hidden" name="items" value={JSON.stringify(items)} />

           <div className="space-y-4">
            <div>
                <Label htmlFor="justification">Justificación (Requerido)</Label>
                <Textarea
                id="justification"
                name="justification"
                placeholder="Proporcione una razón clara para la solicitud del presupuesto."
                required
                rows={3}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                />
                {state.errors?.justification && <p className="text-destructive text-sm mt-1">{state.errors.justification as string}</p>}
            </div>
            
            {availableProjectBudget !== null && totalAmount > availableProjectBudget && (
                <Alert variant="warning">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Presupuesto Excedido</AlertTitle>
                    <AlertDescription>
                        El monto solicitado de {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmount)} excede el presupuesto disponible de {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableProjectBudget)} para este proyecto.
                    </AlertDescription>
                </Alert>
            )}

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
                                                    key={account.name}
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
                            {itemErrors.detail && <p className="text-destructive text-sm mt-1">{itemErrors.detail}</p>}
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
                        <DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className={isItemFormInvalid ? 'cursor-not-allowed' : ''}>
                                    <Button onClick={handleSaveItem} aria-disabled={isItemFormInvalid} disabled={isItemFormInvalid}>
                                        {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                                    </Button>
                                </div>
                            </TooltipTrigger>
                            {isItemFormInvalid && <TooltipContent side="top">{tooltipContent}</TooltipContent>}
                        </Tooltip>
                    </DialogFooter>
                    </DialogContent>
                </Dialog>
                {state.errors?.items && <p className="text-destructive text-sm mt-2">{state.errors.items as string}</p>}
                </div>
          </div>
          
             <div className="p-4 bg-muted rounded-lg text-right">
                <p className="text-sm font-medium">Monto Total Solicitado:</p>
                <p className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmount)}</p>
                {availableProjectBudget !== null && (
                    <>
                        <p className="text-sm font-medium mt-2">Presupuesto Restante del Proyecto:</p>
                        <p className={`text-lg font-bold ${totalAmount > availableProjectBudget ? 'text-destructive' : ''}`}>{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(availableProjectBudget)}</p>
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

    

    
