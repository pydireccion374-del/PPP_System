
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
import {
  File,
  Plus,
  Save,
  Trash2,
  AlertTriangle,
  Archive,
  Send,
  Check,
  Edit,
  Copy,
  RotateCcw,
  ArrowLeft,
  ChevronsUpDown,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { getRequests } from '@/lib/data';
import type { AreaDetails, BudgetItem, Project, BudgetRequest, AccountingAccount, User } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { users as allUsersData } from '@/lib/user-data';
import { BudgetItemsImportDialog } from './budget-items-import-dialog';

type FormState = {
  errors?: {
    [key: string]: string[] | string | undefined;
  };
  success?: boolean;
};

const initialState: FormState = {
  errors: {},
};

const initialBudgetItem: BudgetItem = { accountId: '', name: '', detail: '', quantity: 1, unitPrice: 0, total: 0 };

const DRAFT_STORAGE_KEY = 'sistempre-draft-standard-v1';

interface DraftPayload {
  areaName?: string;
  projectYear?: string;
  projectName?: string;
  justification?: string;
  startDate?: string;
  endDate?: string;
  items?: BudgetItem[];
  savedAt?: string;
}

interface RequestFormProps {
  request?: BudgetRequest;
  clonedRequest?: BudgetRequest;
  currentUser: User | null;
  areaFromQuery?: string;
  yearFromQuery?: string;
  areas: AreaDetails[];
  allProjects: Project[];
  accountingAccounts: AccountingAccount[];
}

export function RequestForm({
  request,
  clonedRequest,
  currentUser,
  areaFromQuery,
  yearFromQuery,
  areas,
  allProjects,
  accountingAccounts,
}: RequestFormProps) {
  const isEditing = !!request;
  const seedRequest = request || clonedRequest;
  const formAction = isEditing ? updateRequest : createRequest;
  const [state, dispatchFormAction] = useActionState(formAction as any, initialState) as unknown as [
    FormState,
    (payload: FormData) => void,
  ];
  const { toast } = useToast();

  const [userArea, setUserArea] = useState<AreaDetails | null>(null);
  const [selectedAreaDetails, setSelectedAreaDetails] = useState<AreaDetails | null>(null);
  const [manager, setManager] = useState<User | null>(null);

  const availableProjectYears = useMemo(() => {
    const years = Array.from(
      new Set(allProjects.map((p) => p.year).filter((y): y is number => y != null))
    ).sort((a, b) => b - a);
    return years.length > 0 ? years : [new Date().getFullYear()];
  }, [allProjects]);

  const initialSelectedProject = useMemo(
    () =>
      seedRequest?.proyecto
        ? allProjects.find((p) => p.name === seedRequest.proyecto) || null
        : null,
    [seedRequest, allProjects]
  );

  const defaultProjectYear = useMemo(() => {
    if (initialSelectedProject?.year) return String(initialSelectedProject.year);
    if (yearFromQuery && yearFromQuery !== 'all' && availableProjectYears.includes(Number(yearFromQuery))) {
      return yearFromQuery;
    }
    const curr = new Date().getFullYear();
    if (availableProjectYears.includes(curr)) return String(curr);
    return String(availableProjectYears[0]);
  }, [initialSelectedProject, yearFromQuery, availableProjectYears]);

  const [selectedProjectYear, setSelectedProjectYear] = useState<string>(defaultProjectYear);
  const [selectedProject, setSelectedProject] = useState<Project | null>(initialSelectedProject);

  const [items, setItems] = useState<BudgetItem[]>(seedRequest?.items || []);
  const [totalAmount, setTotalAmount] = useState(seedRequest?.amount || 0);
  const [availableProjectBudget, setAvailableProjectBudget] = useState<number | null>(null);
  const [committedProjectBudget, setCommittedProjectBudget] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [retainedUrls, setRetainedUrls] = useState<string[]>(
    request?.supportingDocumentationUrls || []
  );

  // State for the item modal
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const [accountIdPopoverOpen, setAccountIdPopoverOpen] = useState(false);
  const [namePopoverOpen, setNamePopoverOpen] = useState(false);

  // States for controlled inputs
  const [justification, setJustification] = useState(seedRequest?.justification || '');
  const [startDate, setStartDate] = useState(
    seedRequest?.startDate ? format(new Date(seedRequest.startDate), 'yyyy-MM-dd') : ''
  );
  const [endDate, setEndDate] = useState(
    seedRequest?.endDate ? format(new Date(seedRequest.endDate), 'yyyy-MM-dd') : ''
  );

  const [savedDraft, setSavedDraft] = useState<DraftPayload | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  useEffect(() => {
    let initialArea: AreaDetails | undefined;
    if (seedRequest) {
      initialArea = areas.find((a) => a.name === seedRequest.area);
    } else if (areaFromQuery) {
      initialArea = areas.find((a) => a.name === areaFromQuery);
    } else if (currentUser && currentUser.role !== 'admin') {
      initialArea = areas.find((a) => a.managerEmail === currentUser.email);
      if (initialArea) setUserArea(initialArea);
    }
    setSelectedAreaDetails(initialArea || null);

    if (seedRequest?.proyecto) {
      const project = allProjects.find((p) => p.name === seedRequest.proyecto) || null;
      setSelectedProject(project);
    }
  }, [currentUser, seedRequest, areaFromQuery, areas, allProjects]);

  useEffect(() => {
    if (isEditing || clonedRequest) return;
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DraftPayload;
        if (parsed && (parsed.justification || (parsed.items && parsed.items.length > 0) || parsed.projectName)) {
          setSavedDraft(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [isEditing, clonedRequest]);

  useEffect(() => {
    if (isEditing || clonedRequest || isSubmittingForm) return;
    const hasContent =
      Boolean(justification.trim()) ||
      items.length > 0 ||
      Boolean(selectedProject) ||
      Boolean(startDate) ||
      Boolean(endDate);
    if (!hasContent) return;

    const timer = window.setTimeout(() => {
      try {
        const payload: DraftPayload = {
          areaName: selectedAreaDetails?.name,
          projectYear: selectedProjectYear,
          projectName: selectedProject?.name,
          justification,
          startDate,
          endDate,
          items,
          savedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore quota errors
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [
    isEditing,
    clonedRequest,
    isSubmittingForm,
    selectedAreaDetails?.name,
    selectedProjectYear,
    selectedProject,
    justification,
    startDate,
    endDate,
    items,
  ]);

  const isDirty = useMemo(() => {
    if (isSubmittingForm) return false;
    if (isEditing) {
      return (
        justification !== (request?.justification || '') ||
        items.length !== (request?.items?.length || 0) ||
        selectedFiles.length > 0
      );
    }
    return Boolean(justification.trim()) || items.length > 0 || selectedFiles.length > 0;
  }, [isSubmittingForm, isEditing, justification, items.length, request, selectedFiles.length]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (selectedAreaDetails) {
      const foundManager = allUsersData.find((u) => u.email === selectedAreaDetails.managerEmail);
      setManager(foundManager || null);
    } else {
      setManager(null);
    }
  }, [selectedAreaDetails]);

  const projects = useMemo(() => {
    if (selectedAreaDetails) {
      return allProjects.filter(
        (p) =>
          p.area === selectedAreaDetails.name &&
          (selectedProjectYear === 'all' || p.year?.toString() === selectedProjectYear)
      );
    }
    return [];
  }, [selectedAreaDetails, allProjects, selectedProjectYear]);

  useEffect(() => {
    const calculateBudget = async () => {
      if (selectedProject?.assignedAmount != null) {
        const allRequests = await getRequests();
        const committedBudget = allRequests
          .filter(
            (r) =>
              r.proyecto === selectedProject.name &&
              (r.status === 'Approved' || r.status === 'Pending' || r.status === 'En revisión') &&
              r.id !== request?.id
          )
          .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
        const available = selectedProject.assignedAmount - committedBudget;
        setAvailableProjectBudget(available);
        setCommittedProjectBudget(committedBudget);
      } else {
        setAvailableProjectBudget(null);
        setCommittedProjectBudget(null);
      }
    };
    if (selectedProject) {
      calculateBudget();
    } else {
      setAvailableProjectBudget(null);
      setCommittedProjectBudget(null);
    }
  }, [selectedProject, request?.id, items]);

  useEffect(() => {
    if (state?.errors) {
      const errorMessages = Object.values(state.errors as Record<string, string | string[] | undefined>).flat().filter(Boolean).join('\n');
      if (errorMessages) {
        setIsSubmittingForm(false);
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
  

  const handleInlineItemNumericChange = (
    index: number,
    field: 'quantity' | 'unitPrice',
    rawValue: string
  ) => {
    const num = rawValue === '' ? 0 : Number(rawValue);
    if (Number.isNaN(num) || num < 0) return;
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const nextQty = field === 'quantity' ? num : item.quantity;
        const nextPrice = field === 'unitPrice' ? num : item.unitPrice;
        return {
          ...item,
          [field]: num,
          total: nextQty * nextPrice,
        };
      })
    );
  };

  const handleDuplicateItem = (index: number) => {
    const itemToCopy = items[index];
    if (!itemToCopy) return;
    setItems((prev) => [
      ...prev.slice(0, index + 1),
      { ...itemToCopy },
      ...prev.slice(index + 1),
    ]);
  };

  const handleBulkImport = (imported: BudgetItem[]) => {
    setItems((prev) => [...prev, ...imported]);
    toast({
      title: 'Rubros importados',
      description: `Se añadieron ${imported.length} rubro(s) al desglose.`,
    });
  };

  const handleProjectChange = (projectName: string) => {
    const project =
      projects.find((p) => p.name === projectName) ||
      allProjects.find((p) => p.name === projectName) ||
      null;
    setSelectedProject(project);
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

  const handleRestoreDraft = () => {
    if (!savedDraft) return;
    if (savedDraft.areaName) {
      const area = areas.find((a) => a.name === savedDraft.areaName);
      if (area) setSelectedAreaDetails(area);
    }
    if (savedDraft.projectYear) {
      setSelectedProjectYear(savedDraft.projectYear);
    }
    if (savedDraft.projectName) {
      const proj = allProjects.find((p) => p.name === savedDraft.projectName) || null;
      setSelectedProject(proj);
    }
    if (savedDraft.justification) setJustification(savedDraft.justification);
    if (savedDraft.startDate) setStartDate(savedDraft.startDate);
    if (savedDraft.endDate) setEndDate(savedDraft.endDate);
    if (savedDraft.items) setItems(savedDraft.items);
    setSavedDraft(null);
    toast({ title: 'Borrador restaurado', description: 'Se recuperaron los datos guardados.' });
  };

  const handleDiscardDraft = () => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSavedDraft(null);
  };

  const removeRetainedUrl = (index: number) => {
    setRetainedUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const backHref = yearFromQuery
    ? `/requests?year=${encodeURIComponent(yearFromQuery)}`
    : '/requests';

  return (
    <TooltipProvider>
    <form
      action={dispatchFormAction}
      onSubmit={() => {
        setIsSubmittingForm(true);
        try {
          window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }}
    >
      {isEditing && <input type="hidden" name="requestId" value={request.id} />}
      {isEditing && (
        <input
          type="hidden"
          name="retainedDocumentationUrls"
          value={JSON.stringify(retainedUrls)}
        />
      )}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-headline">
                {isEditing
                  ? 'Modificar Solicitud de Presupuesto'
                  : 'Nueva Solicitud de Presupuesto'}
              </CardTitle>
              <CardDescription>
                {isEditing
                  ? 'Ajuste los detalles de la solicitud y vuelva a enviarla.'
                  : 'Complete el siguiente formulario para enviar una nueva solicitud de presupuesto.'}
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={backHref}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Link>
            </Button>
          </div>

          {clonedRequest && (
            <Alert className="mt-3">
              <Copy className="h-4 w-4" />
              <AlertTitle>Duplicando solicitud {clonedRequest.id}</AlertTitle>
              <AlertDescription>
                Se han precargado el área, proyecto, justificación y partidas contables. Ajuste las
                fechas o montos antes de enviar.
              </AlertDescription>
            </Alert>
          )}

          {savedDraft && !isEditing && !clonedRequest && (
            <Alert className="mt-3">
              <RotateCcw className="h-4 w-4" />
              <AlertTitle>Borrador guardado automáticamente</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2 mt-1">
                <span>Tienes datos de una solicitud sin enviar guardados en este navegador.</span>
                <div className="flex items-center gap-2">
                  <Button type="button" size="sm" onClick={handleRestoreDraft}>
                    Restaurar borrador
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={handleDiscardDraft}>
                    Descartar
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}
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
                  {areas.map(area => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {state.errors?.area && <p className="text-destructive text-sm mt-1">{state.errors.area as string}</p>}
               {manager && (
                  <div className="mt-2 p-4 bg-muted rounded-lg">
                    <Label className="text-xs font-medium text-muted-foreground">Gestor del Área</Label>
                    <div className="flex items-center gap-3 pt-2">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={manager.avatarUrl} alt={manager.name} />
                        <AvatarFallback>{manager.name.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{manager.name}</p>
                        <p className="text-xs text-muted-foreground">{manager.email}</p>
                      </div>
                    </div>
                  </div>
                )}
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="proyecto">Proyecto (Requerido)</Label>
                  <Select
                    value={selectedProjectYear}
                    onValueChange={(val) => {
                      setSelectedProjectYear(val);
                      setSelectedProject(null);
                    }}
                  >
                    <SelectTrigger className="h-7 w-[125px] text-xs">
                      <SelectValue placeholder="Año" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los años</SelectItem>
                      {availableProjectYears.map((yr) => (
                        <SelectItem key={yr} value={String(yr)}>
                          Ejercicio {yr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                    <Input type="date" id="endDate" name="endDate" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate} required />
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
                            <TableCell className="font-mono text-xs">{item.accountId}</TableCell>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{item.detail}</TableCell>
                            <TableCell className="text-center">
                              <Input
                                type="number"
                                min={1}
                                value={item.quantity}
                                onChange={(e) =>
                                  handleInlineItemNumericChange(index, 'quantity', e.target.value)
                                }
                                className="w-16 h-8 text-center mx-auto tabular-nums"
                                aria-label="Cantidad"
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={item.unitPrice}
                                onChange={(e) =>
                                  handleInlineItemNumericChange(index, 'unitPrice', e.target.value)
                                }
                                className="w-28 h-8 text-right ml-auto tabular-nums"
                                aria-label="Precio unitario"
                              />
                            </TableCell>
                            <TableCell className="text-right font-medium tabular-nums whitespace-nowrap">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</TableCell>
                            <TableCell className="text-right whitespace-nowrap">
                                <Button variant="ghost" size="icon" type="button" onClick={() => handleDuplicateItem(index)} title="Duplicar rubro">
                                    <Copy className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" type="button" onClick={() => handleEditItem(index)} title="Editar rubro">
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" type="button" onClick={() => removeItem(index)} title="Eliminar rubro">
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
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    <DialogTrigger asChild>
                    <Button variant="outline" size="sm" type="button" onClick={() => { setEditingItemIndex(null); setCurrentItem(initialBudgetItem); setIsItemModalOpen(true); }}>
                            <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                        </Button>
                    </DialogTrigger>
                    <BudgetItemsImportDialog
                      accountingAccounts={accountingAccounts}
                      onImport={handleBulkImport}
                    />
                  </div>
                    <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Auxiliar</Label>
                             <Popover modal open={accountIdPopoverOpen} onOpenChange={setAccountIdPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" aria-expanded={accountIdPopoverOpen} className="w-full justify-between">
                                    {currentItem.accountId || "Seleccionar auxiliar..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Buscar auxiliar..." />
                                        <CommandList>
                                            <CommandEmpty>No se encontró el auxiliar.</CommandEmpty>
                                            <CommandGroup>
                                            {accountingAccounts.map((account) => (
                                                <CommandItem
                                                key={account.id}
                                                value={`${account.id} ${account.name}`}
                                                onSelect={() => {
                                                    handleItemChange('accountId', currentItem.accountId === account.id ? '' : account.id);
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
                            <Popover modal open={namePopoverOpen} onOpenChange={setNamePopoverOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" aria-expanded={namePopoverOpen} className="w-full justify-between">
                                        <span className="truncate">{currentItem.name || "Seleccionar denominación..."}</span>
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Buscar denominación..." />
                                        <CommandList>
                                            <CommandEmpty>No se encontró la denominación.</CommandEmpty>
                                            <CommandGroup>
                                                {accountingAccounts.map((account) => (
                                                    <CommandItem
                                                    key={account.id}
                                                    value={`${account.name} ${account.id}`}
                                                    onSelect={() => {
                                                        handleItemChange('name', currentItem.name === account.name ? '' : account.name);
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
                    {Array.isArray(state.errors?.amount) ? (state.errors?.amount as string[]).join(', ') : state.errors?.amount as string}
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
                    <p className="text-sm font-medium">Nuevos archivos seleccionados:</p>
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
            {isEditing && retainedUrls.length > 0 && (
                 <div className="mt-2 space-y-2">
                    <p className="text-sm font-medium">Archivos adjuntos conservados:</p>
                     <ul className="space-y-1 text-sm text-muted-foreground">
                        {retainedUrls.map((url, index) => (
                            <li key={index} className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <File className="size-4 shrink-0" />
                                  <a href={url} target="_blank" rel="noreferrer noopener" className="hover:underline truncate">
                                    {decodeURIComponent(url.split('/').pop() || `Documento ${index + 1}`)}
                                  </a>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-destructive shrink-0"
                                  onClick={() => removeRetainedUrl(index)}
                                  title="Quitar archivo"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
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
