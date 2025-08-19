
'use client';

import React, { useActionState, useEffect, useState } from 'react';
import { createOffScheduleRequest } from '@/app/actions';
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
import { File, Plus, Save, Trash2, Check, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAreas, getProjects } from '@/lib/data';
import type { AreaDetails, BudgetItem, MilestoneItem, AccountingAccount, User, Project } from '@/lib/types';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ChevronsUpDown } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Skeleton } from './ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const initialState = {
  errors: {},
};

// Lazy load the accounting accounts
const getAccountingAccounts = async (): Promise<AccountingAccount[]> => {
    const dataModule = await import('@/lib/data');
    return dataModule.accountingAccounts;
};

const initialBudgetItem: BudgetItem = { accountId: '', name: '', detail: '', quantity: 1, unitPrice: 0, total: 0 };

export function OffScheduleRequestForm({ currentUser }: { currentUser: User | null }) {
  const [state, dispatchFormAction] = useActionState(createOffScheduleRequest, initialState);
  const { toast } = useToast();

  const [areas, setAreas] = useState<AreaDetails[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [userArea, setUserArea] = useState<AreaDetails | null>(null);
  const [supervisors, setSupervisors] = useState<User[]>([]);

  const [accountingAccounts, setAccountingAccounts] = useState<AccountingAccount[]>([]);
  const [selectedAreaDetails, setSelectedAreaDetails] = useState<AreaDetails | undefined>();
  const [manager, setManager] = useState<User | null>(null);
  
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([{ activity: '', startDate: '', endDate: '' }]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const [accountIdPopoverOpen, setAccountIdPopoverOpen] = useState(false);
  const [namePopoverOpen, setNamePopoverOpen] = useState(false);
  
  // States for controlled inputs
  const [antecedentes, setAntecedentes] = useState('');
  const [vinculacionPPP, setVinculacionPPP] = useState('');
  const [general, setGeneral] = useState('');
  const [especificos, setEspecificos] = useState('');
  const [actividades, setActividades] = useState('');
  const [modeloIntervencion, setModeloIntervencion] = useState('');
  const [alcance, setAlcance] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [areasInvolucradas, setAreasInvolucradas] = useState('');
  const [selectedPoaProduct, setSelectedPoaProduct] = useState('');
  const [poaProductPopoverOpen, setPoaProductPopoverOpen] = useState(false);
  const [searchPoaQuery, setSearchPoaQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadInitialData() {
        setIsLoading(true);
        const [areaList, accounts, projects, users] = await Promise.all([
            getAreas(),
            getAccountingAccounts(),
            getProjects(),
             // This is a placeholder, in a real app you might need a dedicated function to get all users
            import('@/lib/data').then(m => m.getRequests().then(reqs => {
                const userMap = new Map<string, User>();
                reqs.forEach(r => userMap.set(r.requester.email, r.requester));
                // Add seeded users too to have all managers
                 const seededUsers: User[] = [
                    { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=A', email: 'alice@example.com', role: 'user' },
                    { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=B', email: 'bob@example.com', role: 'user' },
                    { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=C', email: 'charlie@example.com', role: 'user' },
                    { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=D', email: 'diana@example.com', role: 'user' },
                    { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=E', email: 'eve@example.com', role: 'user' },
                    { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=F', email: 'frank@example.com', role: 'user' },
                    { name: 'Grace Lee', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=G', email: 'grace@example.com', role: 'user' },
                    { name: 'Henry Scott', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=H', email: 'henry@example.com', role: 'user' },
                    { name: 'Ivy Green', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=I', email: 'ivy@example.com', role: 'user' },
                    { name: 'Jack King', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack@example.com', role: 'user' },
                    { name: 'Karen Wright', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=K', email: 'karen@example.com', role: 'user' },
                    { name: 'Leo Young', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=L', email: 'leo@example.com', role: 'user' },
                    { name: 'Mona Hall', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=M', email: 'mona@example.com', role: 'user' },
                    { name: 'Nate Allen', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=N', email: 'nate@example.com', role: 'user' },
                    { name: 'Olivia Nelson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=O', email: 'olivia@example.com', role: 'user' },
                    { name: 'Paul Carter', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=P', email: 'paul@example.com', role: 'user' },
                    { name: 'Eurys Paredes', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff', email: 'eurys.paredes@cultura.gob.do', role: 'admin' },
                    { name: 'Paola Carter', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=P', email: 'paola.carter@example.com', role: 'user' },
                    { name: 'Jack Black', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack.b@cultura.gob.do', role: 'user' },
                ];
                seededUsers.forEach(u => userMap.set(u.email, u));
                return Array.from(userMap.values());
              }))
        ]);
        
        setAreas(areaList);
        setAccountingAccounts(accounts);
        setAllProjects(projects);
        setAllUsers(users);
        
        if (currentUser && currentUser.role !== 'admin') {
            const areaForUser = areaList.find(a => a.managerEmail === currentUser.email);
            if (areaForUser) {
                setUserArea(areaForUser);
                setSelectedAreaDetails(areaForUser);
            }
        }

        // This is a placeholder for supervisor logic. 
        // In a real app, you'd fetch a list of users with a 'manager' or 'supervisor' role.
        // For now, we'll just use the current user as an example.
        if(currentUser) setSupervisors([currentUser]); 
        setIsLoading(false);
    }
    loadInitialData();
  }, [currentUser]);

  useEffect(() => {
    if (selectedAreaDetails) {
        const foundManager = allUsers.find(u => u.email === selectedAreaDetails.managerEmail);
        setManager(foundManager || null);
    } else {
        setManager(null);
    }
  }, [selectedAreaDetails, allUsers]);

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

  const handleMilestoneChange = (index: number, field: keyof MilestoneItem, value: string) => {
    const newMilestones = [...milestones];
    (newMilestones[index] as any)[field] = value;
    setMilestones(newMilestones);
  };

  const handleAutoGrow = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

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

  const poaProductsForArea = selectedAreaDetails ? allProjects.filter(p => p.area === selectedAreaDetails.name) : [];
  const filteredPoaProducts = searchPoaQuery === ''
    ? poaProductsForArea
    : poaProductsForArea.filter(p => p.name.toLowerCase().includes(searchPoaQuery.toLowerCase()));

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
  
  const isAreaSelectionDisabled = currentUser?.role !== 'admin' && !!userArea;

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
    )
  }

  return (
    <TooltipProvider>
    <form action={dispatchFormAction}>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Proyecto Fuera de POA</CardTitle>
          <CardDescription>
            Complete el formulario para una solicitud que no está en la programación financiera. (Usuario: {currentUser?.name})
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
                  const areaDetails = areas.find(a => a.name === value);
                  setSelectedAreaDetails(areaDetails);
                  setSelectedPoaProduct(''); // Reset POA product when area changes
                }}
                value={selectedAreaDetails?.name}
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

            <div>
                <Label htmlFor="projectName">Nombre del Proyecto (Requerido)</Label>
                <Input 
                    id="projectName"
                    name="projectName"
                    placeholder="Escriba el nombre del proyecto" 
                    required 
                />
                {state.errors?.projectName && <p className="text-destructive text-sm mt-1">{state.errors.projectName as string}</p>}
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

            <div className='md:col-span-2'>
              <Label htmlFor="poaProduct">Producto POA (Opcional)</Label>
              <input type="hidden" name="poaProduct" value={selectedPoaProduct} />
              <Popover open={poaProductPopoverOpen} onOpenChange={setPoaProductPopoverOpen}>
                  <PopoverTrigger asChild>
                      <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={poaProductPopoverOpen}
                          className="w-full justify-between"
                          disabled={!selectedAreaDetails}
                      >
                          <span className="truncate">
                              {selectedPoaProduct || (selectedAreaDetails ? "Vincular a un producto POA existente" : "Seleccione un área primero")}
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
                          <CommandList>
                            <CommandEmpty>No se encontró el producto.</CommandEmpty>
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
                                        onSelect={() => {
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

          </div>
          
          <input type="hidden" name="amount" value={totalAmount} />
          <input type="hidden" name="items" value={JSON.stringify(items)} />
          <input type="hidden" name="milestones" value={JSON.stringify(milestones.filter(m => m.activity || m.startDate || m.endDate))} />
          
          <div className="space-y-4">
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
                      rows={2}
                      value={antecedentes}
                      onChange={(e) => setAntecedentes(e.target.value)}
                    />
                    {state.errors?.antecedentes && <p className="text-destructive text-sm mt-1">{state.errors.antecedentes as string}</p>}
              </div>
              <div>
                <Label htmlFor="vinculacionPPP">Vinculación a otros PPP</Label>
                <Textarea
                  id="vinculacionPPP"
                  name="vinculacionPPP"
                  placeholder="¿Cómo se alinea este proyecto a los ODS, END, Plan de Gobierno, PNPSP, PEI u otra política pública vigente?"
                  rows={2}
                  value={vinculacionPPP}
                  onChange={(e) => setVinculacionPPP(e.target.value)}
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
                  rows={2}
                  value={general}
                  onChange={(e) => setGeneral(e.target.value)}
                />
                  {state.errors?.general && <p className="text-destructive text-sm mt-1">{state.errors.general as string}</p>}
              </div>
              <div>
                <Label htmlFor="especificos">Específicos</Label>
                <Textarea
                  id="especificos"
                  name="especificos"
                  placeholder="¿Cuáles son las metas concretas y medibles que se pretenden alcanzar?"
                  rows={2}
                  value={especificos}
                  onChange={(e) => setEspecificos(e.target.value)}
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
                      placeholder="¿Qué es lo que vamos a hacer para conseguir los objetivos? [Ejemplo: Desarrollar capacidades en los artistas, proyectos de ley, proveer recursos, remodelaciones, formación, promoción, manifestaciones culturales, etc.]."
                      rows={3}
                      value={actividades}
                      onChange={(e) => setActividades(e.target.value)}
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
                      value={modeloIntervencion}
                      onChange={(e) => setModeloIntervencion(e.target.value)}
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
                      value={alcance}
                      onChange={(e) => setAlcance(e.target.value)}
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
                      <Select name="responsable">
                          <SelectTrigger id="responsable">
                              <SelectValue placeholder="Seleccione una opción" />
                          </SelectTrigger>
                          <SelectContent>
                              {areas.map(area => <SelectItem key={area.name} value={area.name}>{area.name}</SelectItem>)}
                          </SelectContent>
                      </Select>
                      {state.errors?.responsable && <p className="text-destructive text-sm mt-1">{state.errors.responsable as string}</p>}
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="supervisor">Supervisor</Label>
                      <p className="text-sm text-muted-foreground mb-1">¿Quién supervisa y reporta avances sobre este proyecto?</p>
                      <Select name="supervisor">
                          <SelectTrigger id="supervisor">
                              <SelectValue placeholder="Seleccione una opción" />
                          </SelectTrigger>
                          <SelectContent>
                              {supervisors.map(user => <SelectItem key={user.email} value={user.name}>{user.name}</SelectItem>)}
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
                          value={areasInvolucradas}
                          onChange={(e) => setAreasInvolucradas(e.target.value)}
                      />
                      {state.errors?.areasInvolucradas && <p className="text-destructive text-sm mt-1">{state.errors.areasInvolucradas as string}</p>}
                  </div>
              </div>
          </div>
          
             <div className="p-4 bg-muted rounded-lg text-right">
                <p className="text-sm font-medium">Monto Total Solicitado:</p>
                <p className="text-2xl font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(totalAmount)}</p>
             </div>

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
              Puede seleccionar múltiples archivos.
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
          </div>
        </CardContent>
        <CardFooter>
            <Button type="submit">
                <Save className="mr-2" />
                Enviar Solicitud
            </Button>
        </CardFooter>
      </Card>
    </form>
    </TooltipProvider>
  );
}

    