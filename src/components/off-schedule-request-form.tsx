'use client';

import React, { useActionState, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createOffScheduleRequest, updateOffScheduleRequest } from '@/app/actions';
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
  Check,
  Edit,
  Send,
  Archive,
  Copy,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { BudgetItemsImportDialog } from './budget-items-import-dialog';
import type {
  AreaDetails,
  BudgetItem,
  BudgetRequest,
  MilestoneItem,
  AccountingAccount,
  User,
  Project,
} from '@/lib/types';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ChevronsUpDown } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from './ui/tooltip';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { users as allUsersData } from '@/lib/user-data';
import { format } from 'date-fns';

type OffScheduleFormState = {
  errors?: {
    area?: string | string[];
    projectName?: string | string[];
    poaProduct?: string | string[];
    startDate?: string | string[];
    endDate?: string | string[];
    antecedentes?: string | string[];
    vinculacionPPP?: string | string[];
    general?: string | string[];
    especificos?: string | string[];
    actividades?: string | string[];
    modeloIntervencion?: string | string[];
    alcance?: string | string[];
    items?: string | string[];
    milestones?: string | string[];
    responsable?: string | string[];
    supervisor?: string | string[];
    areasInvolucradas?: string | string[];
    form?: string[];
    [key: string]: string | string[] | undefined;
  };
};

const initialState: OffScheduleFormState = {
  errors: {},
};

const initialBudgetItem: BudgetItem = {
  accountId: '',
  name: '',
  detail: '',
  quantity: 1,
  unitPrice: 0,
  total: 0,
};

const DRAFT_STORAGE_KEY = 'sistempre-draft-offschedule-v1';

interface OffScheduleDraftPayload {
  areaName?: string;
  projectName?: string;
  selectedPoaProduct?: string;
  startDate?: string;
  endDate?: string;
  antecedentes?: string;
  vinculacionPPP?: string;
  general?: string;
  especificos?: string;
  actividades?: string;
  modeloIntervencion?: string;
  alcance?: string;
  responsable?: string;
  supervisor?: string;
  areasInvolucradas?: string;
  items?: BudgetItem[];
  milestones?: MilestoneItem[];
  savedAt?: string;
}

interface OffScheduleRequestFormProps {
  request?: BudgetRequest;
  clonedRequest?: BudgetRequest;
  currentUser: User | null;
  areaFromQuery?: string;
  yearFromQuery?: string;
  areas: AreaDetails[];
  allProjects: Project[];
  accountingAccounts: AccountingAccount[];
}

function formatDateInput(dateStr?: string) {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'yyyy-MM-dd');
  } catch {
    return dateStr.slice(0, 10);
  }
}

export function OffScheduleRequestForm({
  request,
  clonedRequest,
  currentUser,
  areaFromQuery,
  yearFromQuery,
  areas,
  allProjects,
  accountingAccounts,
}: OffScheduleRequestFormProps) {
  const isEditing = !!request;
  const seedRequest = request || clonedRequest;
  const formAction = isEditing ? updateOffScheduleRequest : createOffScheduleRequest;
  const [state, dispatchFormAction] = useActionState(
    formAction as any,
    initialState
  ) as unknown as [OffScheduleFormState, (payload: FormData) => void];
  const { toast } = useToast();

  const [userArea, setUserArea] = useState<AreaDetails | null>(null);
  const [supervisors, setSupervisors] = useState<User[]>(allUsersData);

  const [selectedAreaDetails, setSelectedAreaDetails] = useState<AreaDetails | undefined>(() => {
    if (seedRequest) return areas.find((a) => a.name === seedRequest.area);
    if (areaFromQuery) return areas.find((a) => a.name === areaFromQuery);
    return undefined;
  });
  const [manager, setManager] = useState<User | null>(null);

  const [projectName, setProjectName] = useState(seedRequest?.projectName || '');
  const [items, setItems] = useState<BudgetItem[]>(seedRequest?.items || []);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(seedRequest?.milestones || []);
  const [totalAmount, setTotalAmount] = useState(seedRequest?.amount || 0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [retainedUrls, setRetainedUrls] = useState<string[]>(
    request?.supportingDocumentationUrls || []
  );

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<BudgetItem>(initialBudgetItem);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string | null>>({});

  const [accountIdPopoverOpen, setAccountIdPopoverOpen] = useState(false);
  const [namePopoverOpen, setNamePopoverOpen] = useState(false);

  // States for controlled inputs
  const [antecedentes, setAntecedentes] = useState(seedRequest?.antecedentes || '');
  const [vinculacionPPP, setVinculacionPPP] = useState(seedRequest?.vinculacionPPP || '');
  const [general, setGeneral] = useState(seedRequest?.general || '');
  const [especificos, setEspecificos] = useState(seedRequest?.especificos || '');
  const [actividades, setActividades] = useState(seedRequest?.actividades || '');
  const [modeloIntervencion, setModeloIntervencion] = useState(
    seedRequest?.modeloIntervencion || ''
  );
  const [alcance, setAlcance] = useState(seedRequest?.alcance || '');
  const [startDate, setStartDate] = useState(formatDateInput(seedRequest?.startDate));
  const [endDate, setEndDate] = useState(formatDateInput(seedRequest?.endDate));
  const [responsable, setResponsable] = useState(seedRequest?.responsable || '');
  const [supervisor, setSupervisor] = useState(seedRequest?.supervisor || '');
  const [areasInvolucradas, setAreasInvolucradas] = useState(
    seedRequest?.areasInvolucradas || ''
  );
  const [selectedPoaProduct, setSelectedPoaProduct] = useState(seedRequest?.poaProduct || '');
  const [poaProductPopoverOpen, setPoaProductPopoverOpen] = useState(false);
  const [searchPoaQuery, setSearchPoaQuery] = useState('');

  const [savedDraft, setSavedDraft] = useState<OffScheduleDraftPayload | null>(null);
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
    setSelectedAreaDetails(initialArea);

    if (currentUser && !allUsersData.some((u) => u.email === currentUser.email)) {
      setSupervisors([currentUser, ...allUsersData]);
    } else {
      setSupervisors(allUsersData);
    }
  }, [currentUser, areaFromQuery, areas, seedRequest]);

  useEffect(() => {
    if (isEditing || clonedRequest) return;
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OffScheduleDraftPayload;
        if (
          parsed &&
          (parsed.projectName ||
            parsed.antecedentes ||
            parsed.general ||
            (parsed.items && parsed.items.length > 0))
        ) {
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
      Boolean(projectName.trim()) ||
      Boolean(antecedentes.trim()) ||
      Boolean(general.trim()) ||
      Boolean(actividades.trim()) ||
      items.length > 0 ||
      milestones.length > 0;
    if (!hasContent) return;

    const timer = window.setTimeout(() => {
      try {
        const payload: OffScheduleDraftPayload = {
          areaName: selectedAreaDetails?.name,
          projectName,
          selectedPoaProduct,
          startDate,
          endDate,
          antecedentes,
          vinculacionPPP,
          general,
          especificos,
          actividades,
          modeloIntervencion,
          alcance,
          responsable,
          supervisor,
          areasInvolucradas,
          items,
          milestones,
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
    projectName,
    selectedPoaProduct,
    startDate,
    endDate,
    antecedentes,
    vinculacionPPP,
    general,
    especificos,
    actividades,
    modeloIntervencion,
    alcance,
    responsable,
    supervisor,
    areasInvolucradas,
    items,
    milestones,
  ]);

  const isDirty = useMemo(() => {
    if (isSubmittingForm) return false;
    if (isEditing) {
      return (
        projectName !== (request?.projectName || '') ||
        antecedentes !== (request?.antecedentes || '') ||
        items.length !== (request?.items?.length || 0) ||
        selectedFiles.length > 0
      );
    }
    return (
      Boolean(projectName.trim()) ||
      Boolean(antecedentes.trim()) ||
      Boolean(general.trim()) ||
      items.length > 0 ||
      selectedFiles.length > 0
    );
  }, [
    isSubmittingForm,
    isEditing,
    projectName,
    antecedentes,
    general,
    items.length,
    request,
    selectedFiles.length,
  ]);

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

  useEffect(() => {
    if (state?.errors) {
      const errorMessages = Object.values(state.errors).flat().filter(Boolean).join('\n');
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
    return Object.values(errors).every((v) => v === null);
  };

  useEffect(() => {
    validateItem(currentItem);
  }, [currentItem]);

  const handleItemChange = (field: keyof BudgetItem, value: string | number) => {
    const updatedItem = { ...currentItem, [field]: value };

    if (field === 'accountId') {
      const account = accountingAccounts.find((acc) => acc.id === value);
      if (account) {
        updatedItem.name = account.name;
      }
    }

    if (field === 'name') {
      const account = accountingAccounts.find((acc) => acc.name === value);
      if (account) {
        updatedItem.accountId = account.id;
      }
    }

    if (field === 'quantity' || field === 'unitPrice') {
      if (field === 'quantity') updatedItem.quantity = Number(value) || 0;
      if (field === 'unitPrice') updatedItem.unitPrice = Number(value) || 0;
    }

    updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
    setCurrentItem(updatedItem);
  };

  const handleMilestoneChange = (index: number, field: keyof MilestoneItem, value: string) => {
    const newMilestones = [...milestones];
    newMilestones[index] = { ...newMilestones[index], [field]: value };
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

  const removeRetainedUrl = (index: number) => {
    setRetainedUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const poaProductsForArea = selectedAreaDetails
    ? allProjects.filter((p) => p.area === selectedAreaDetails.name)
    : [];
  const filteredPoaProducts =
    searchPoaQuery === ''
      ? poaProductsForArea
      : poaProductsForArea.filter((p) =>
          p.name.toLowerCase().includes(searchPoaQuery.toLowerCase())
        );

  const isItemFormInvalid = Object.values(itemErrors).some((v) => v !== null);

  const tooltipContent = isItemFormInvalid ? (
    <div className="text-left">
      <p className="font-semibold mb-1">Campos requeridos:</p>
      <ul className="list-disc pl-4">
        {Object.entries(itemErrors).map(
          ([key, error]) => error && <li key={key}>{error}</li>
        )}
      </ul>
    </div>
  ) : (
    'Añadir Rubro'
  );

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

  const handleRestoreDraft = () => {
    if (!savedDraft) return;
    if (savedDraft.areaName) {
      const area = areas.find((a) => a.name === savedDraft.areaName);
      if (area) setSelectedAreaDetails(area);
    }
    if (savedDraft.projectName) setProjectName(savedDraft.projectName);
    if (savedDraft.selectedPoaProduct) setSelectedPoaProduct(savedDraft.selectedPoaProduct);
    if (savedDraft.startDate) setStartDate(savedDraft.startDate);
    if (savedDraft.endDate) setEndDate(savedDraft.endDate);
    if (savedDraft.antecedentes) setAntecedentes(savedDraft.antecedentes);
    if (savedDraft.vinculacionPPP) setVinculacionPPP(savedDraft.vinculacionPPP);
    if (savedDraft.general) setGeneral(savedDraft.general);
    if (savedDraft.especificos) setEspecificos(savedDraft.especificos);
    if (savedDraft.actividades) setActividades(savedDraft.actividades);
    if (savedDraft.modeloIntervencion) setModeloIntervencion(savedDraft.modeloIntervencion);
    if (savedDraft.alcance) setAlcance(savedDraft.alcance);
    if (savedDraft.responsable) setResponsable(savedDraft.responsable);
    if (savedDraft.supervisor) setSupervisor(savedDraft.supervisor);
    if (savedDraft.areasInvolucradas) setAreasInvolucradas(savedDraft.areasInvolucradas);
    if (savedDraft.items) setItems(savedDraft.items);
    if (savedDraft.milestones) setMilestones(savedDraft.milestones);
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

  const isAreaSelectionDisabled =
    (currentUser?.role !== 'admin' && !!userArea) || !!areaFromQuery;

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
                    ? `Modificar Proyecto Fuera de POA (${request.id})`
                    : 'Proyecto Fuera de POA'}
                </CardTitle>
                <CardDescription>
                  {isEditing
                    ? 'Ajuste los detalles de la solicitud fuera de programación y vuelva a enviarla.'
                    : 'Complete el formulario para una solicitud que no está en la programación financiera.'}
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
                  Se han precargado los datos narrativos, cronograma y partidas contables. Ajuste
                  las fechas o montos antes de enviar.
                </AlertDescription>
              </Alert>
            )}

            {savedDraft && !isEditing && !clonedRequest && (
              <Alert className="mt-3">
                <RotateCcw className="h-4 w-4" />
                <AlertTitle>Borrador guardado automáticamente</AlertTitle>
                <AlertDescription className="flex flex-wrap items-center justify-between gap-2 mt-1">
                  <span>Tienes datos de un proyecto sin enviar guardados en este navegador.</span>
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
                    const areaDetails = areas.find((a) => a.name === value);
                    setSelectedAreaDetails(areaDetails);
                    setSelectedPoaProduct('');
                  }}
                  value={selectedAreaDetails?.name || ''}
                  disabled={isAreaSelectionDisabled}
                >
                  <SelectTrigger id="area">
                    <SelectValue placeholder="Seleccione un área" />
                  </SelectTrigger>
                  <SelectContent>
                    {areas.map((area) => (
                      <SelectItem key={area.id} value={area.name}>
                        {area.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {state.errors?.area && (
                  <p className="text-destructive text-sm mt-1">{state.errors.area as string}</p>
                )}
                {manager && (
                  <div className="mt-2 p-4 bg-muted rounded-lg">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Gestor del Área
                    </Label>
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

              <div>
                <Label htmlFor="projectName">Nombre del Proyecto (Requerido)</Label>
                <Input
                  id="projectName"
                  name="projectName"
                  placeholder="Escriba el nombre del proyecto"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                />
                {state.errors?.projectName && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.projectName as string}
                  </p>
                )}
              </div>

              <div className="md:col-span-2 grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Fecha de Inicio</Label>
                  <Input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                  {state.errors?.startDate && (
                    <p className="text-destructive text-sm mt-1">
                      {state.errors.startDate as string}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="endDate">Fecha de Finalización</Label>
                  <Input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate}
                    required
                  />
                  {state.errors?.endDate && (
                    <p className="text-destructive text-sm mt-1">
                      {state.errors.endDate as string}
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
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
                        {selectedPoaProduct ||
                          (selectedAreaDetails
                            ? 'Vincular a un producto POA existente'
                            : 'Seleccione un área primero')}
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
                                'mr-2 h-4 w-4',
                                !selectedPoaProduct ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                            Ninguno
                          </CommandItem>
                          {filteredPoaProducts.map((project) => (
                            <CommandItem
                              key={project.id}
                              value={project.name}
                              onSelect={() => {
                                setSelectedPoaProduct(
                                  project.name === selectedPoaProduct ? '' : project.name
                                );
                                setPoaProductPopoverOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  selectedPoaProduct === project.name ? 'opacity-100' : 'opacity-0'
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
                {state.errors?.poaProduct && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.poaProduct as string}
                  </p>
                )}
              </div>
            </div>

            <input type="hidden" name="amount" value={totalAmount} />
            <input type="hidden" name="items" value={JSON.stringify(items)} />
            <input
              type="hidden"
              name="milestones"
              value={JSON.stringify(
                milestones.filter((m) => m.activity || m.startDate || m.endDate)
              )}
            />

            <div className="space-y-4">
              <Separator />
              <div className="text-center">
                <div className="font-medium">Justificación</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿Por qué queremos lograr esto?
                </p>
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
                {state.errors?.antecedentes && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.antecedentes as string}
                  </p>
                )}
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
                {state.errors?.vinculacionPPP && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.vinculacionPPP as string}
                  </p>
                )}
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
                {state.errors?.general && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.general as string}
                  </p>
                )}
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
                {state.errors?.especificos && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.especificos as string}
                  </p>
                )}
              </div>
              <Separator />
              <div className="text-center">
                <div className="font-medium">Estrategia</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿Cómo lo vamos a lograr?
                </p>
              </div>
              <div>
                <Label htmlFor="actividades">Actividades</Label>
                <Textarea
                  id="actividades"
                  name="actividades"
                  placeholder="¿Qué es lo que vamos a hacer para conseguir los objetivos?"
                  rows={3}
                  value={actividades}
                  onChange={(e) => setActividades(e.target.value)}
                />
                {state.errors?.actividades && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.actividades as string}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="modeloIntervencion">Modelo de Intervención</Label>
                <Textarea
                  id="modeloIntervencion"
                  name="modeloIntervencion"
                  placeholder="¿Cuáles son las herramientas que vamos a utilizar para ejecutar el proyecto?"
                  rows={3}
                  value={modeloIntervencion}
                  onChange={(e) => setModeloIntervencion(e.target.value)}
                />
                {state.errors?.modeloIntervencion && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.modeloIntervencion as string}
                  </p>
                )}
              </div>
              <Separator />
              <div className="text-center">
                <div className="font-medium">Componentes y sus costos</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿Qué aspectos necesitas tomar en cuenta para la ejecución del proyecto?
                </p>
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
                            <TableCell className="font-mono text-xs">{item.accountId}</TableCell>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {item.detail}
                            </TableCell>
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
                            <TableCell className="text-right font-medium tabular-nums whitespace-nowrap">
                              {new Intl.NumberFormat('es-DO', {
                                style: 'currency',
                                currency: 'DOP',
                              }).format(item.total)}
                            </TableCell>
                            <TableCell className="text-right whitespace-nowrap">
                              <Button
                                variant="ghost"
                                size="icon"
                                type="button"
                                onClick={() => handleDuplicateItem(index)}
                                title="Duplicar rubro"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                type="button"
                                onClick={() => handleEditItem(index)}
                                title="Editar rubro"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                type="button"
                                onClick={() => removeItem(index)}
                                title="Eliminar rubro"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => {
                      setEditingItemIndex(null);
                      setCurrentItem(initialBudgetItem);
                      setIsItemModalOpen(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Añadir Rubro
                  </Button>
                  <BudgetItemsImportDialog
                    accountingAccounts={accountingAccounts}
                    onImport={handleBulkImport}
                  />
                </div>

                <Dialog open={isItemModalOpen} onOpenChange={setIsItemModalOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {editingItemIndex !== null ? 'Editar Rubro' : 'Añadir Nuevo Rubro'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Auxiliar</Label>
                        <Popover open={accountIdPopoverOpen} onOpenChange={setAccountIdPopoverOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={accountIdPopoverOpen}
                              className="w-full justify-between"
                            >
                              {currentItem.accountId || 'Seleccionar auxiliar...'}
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
                                        handleItemChange(
                                          'accountId',
                                          currentValue === currentItem.accountId ? '' : currentValue
                                        );
                                        setAccountIdPopoverOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4',
                                          currentItem.accountId === account.id
                                            ? 'opacity-100'
                                            : 'opacity-0'
                                        )}
                                      />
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
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={namePopoverOpen}
                              className="w-full justify-between"
                            >
                              <span className="truncate">
                                {currentItem.name || 'Seleccionar denominación...'}
                              </span>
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
                                        handleItemChange(
                                          'name',
                                          currentValue === currentItem.name ? '' : currentValue
                                        );
                                        setNamePopoverOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4',
                                          currentItem.name === account.name
                                            ? 'opacity-100'
                                            : 'opacity-0'
                                        )}
                                      />
                                      {account.name} ({account.id})
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        {itemErrors.name && (
                          <p className="text-destructive text-sm mt-1">{itemErrors.name}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="item-detail">Detalle del Rubro</Label>
                        <Textarea
                          id="item-detail"
                          value={currentItem.detail}
                          onChange={(e) => handleItemChange('detail', e.target.value)}
                        />
                        {itemErrors.detail && (
                          <p className="text-destructive text-sm mt-1">{itemErrors.detail}</p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="item-quantity">Cantidad</Label>
                          <Input
                            id="item-quantity"
                            type="number"
                            value={currentItem.quantity}
                            onChange={(e) => handleItemChange('quantity', e.target.value)}
                          />
                          {itemErrors.quantity && (
                            <p className="text-destructive text-sm mt-1">{itemErrors.quantity}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-unitPrice">Precio Unit. (DOP)</Label>
                          <Input
                            id="item-unitPrice"
                            type="number"
                            value={currentItem.unitPrice}
                            onChange={(e) => handleItemChange('unitPrice', e.target.value)}
                          />
                          {itemErrors.unitPrice && (
                            <p className="text-destructive text-sm mt-1">{itemErrors.unitPrice}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="text-right font-medium">
                          Total:{' '}
                          {new Intl.NumberFormat('es-DO', {
                            style: 'currency',
                            currency: 'DOP',
                          }).format(currentItem.total)}
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Cancelar</Button>
                      </DialogClose>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className={isItemFormInvalid ? 'cursor-not-allowed' : ''}>
                            <Button
                              type="button"
                              onClick={handleSaveItem}
                              aria-disabled={isItemFormInvalid}
                              disabled={isItemFormInvalid}
                            >
                              {editingItemIndex !== null ? 'Guardar Cambios' : 'Añadir Rubro'}
                            </Button>
                          </div>
                        </TooltipTrigger>
                        {isItemFormInvalid && (
                          <TooltipContent side="top">{tooltipContent}</TooltipContent>
                        )}
                      </Tooltip>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                {state.errors?.items && (
                  <p className="text-destructive text-sm mt-2">{state.errors.items as string}</p>
                )}
              </div>

              <Separator />
              <div className="text-center">
                <div className="font-medium">Alcance</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿A qué población vamos a impactar, en qué área geográfica? ¿Cuáles son los
                  productos más importantes que vamos a generar?
                </p>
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
                {state.errors?.alcance && (
                  <p className="text-destructive text-sm mt-1">
                    {state.errors.alcance as string}
                  </p>
                )}
              </div>
              <Separator />
              <div className="text-center">
                <div className="font-medium">Hitos y Cronograma</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿Cuáles son las actividades de mayor impacto que se ejecutarán en el marco de
                  este proyecto? ¿Cuándo se ejecutarán?
                </p>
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
                    <div
                      key={index}
                      className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2 items-start"
                    >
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
                        onChange={(e) =>
                          handleMilestoneChange(index, 'startDate', e.target.value)
                        }
                        className="text-center"
                      />
                      <Input
                        type="date"
                        value={milestone.endDate}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'endDate', e.target.value)
                        }
                        className="text-center"
                        min={milestone.startDate}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMilestone(index)}
                        type="button"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addMilestone}
                  className="mt-4"
                  type="button"
                >
                  <Plus className="mr-2 h-4 w-4" /> Añadir Hito
                </Button>
                {state.errors?.milestones && (
                  <div className="text-destructive text-sm mt-2">
                    {Array.isArray(state.errors.milestones)
                      ? state.errors.milestones.map((error, i) => <div key={i}>{error}</div>)
                      : state.errors.milestones}
                  </div>
                )}
              </div>
              <Separator />
              <div className="text-center">
                <div className="font-medium">Estructura de Gobernabilidad</div>
                <p className="text-sm italic text-muted-foreground mb-2">
                  ¿Con quién lo vamos a lograr?
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="responsable">Responsable</Label>
                  <p className="text-sm text-muted-foreground mb-1">
                    ¿Cuál es el área que estará ejecutando este proyecto?
                  </p>
                  <Select name="responsable" value={responsable} onValueChange={setResponsable}>
                    <SelectTrigger id="responsable">
                      <SelectValue placeholder="Seleccione una opción" />
                    </SelectTrigger>
                    <SelectContent>
                      {areas.map((area) => (
                        <SelectItem key={area.id} value={area.name}>
                          {area.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {state.errors?.responsable && (
                    <p className="text-destructive text-sm mt-1">
                      {state.errors.responsable as string}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supervisor">Supervisor</Label>
                  <p className="text-sm text-muted-foreground mb-1">
                    ¿Quién supervisa y reporta avances sobre este proyecto?
                  </p>
                  <Select name="supervisor" value={supervisor} onValueChange={setSupervisor}>
                    <SelectTrigger id="supervisor">
                      <SelectValue placeholder="Seleccione una opción" />
                    </SelectTrigger>
                    <SelectContent>
                      {supervisors.map((user) => (
                        <SelectItem key={user.email} value={user.name}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {state.errors?.supervisor && (
                    <p className="text-destructive text-sm mt-1">
                      {state.errors.supervisor as string}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="areasInvolucradas">Áreas involucradas</Label>
                  <p className="text-sm text-muted-foreground mb-1">
                    ¿Qué otras áreas de la institución se involucran en este proyecto?
                  </p>
                  <Input
                    id="areasInvolucradas"
                    name="areasInvolucradas"
                    placeholder="Liste otras áreas..."
                    value={areasInvolucradas}
                    onChange={(e) => setAreasInvolucradas(e.target.value)}
                  />
                  {state.errors?.areasInvolucradas && (
                    <p className="text-destructive text-sm mt-1">
                      {state.errors.areasInvolucradas as string}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted rounded-lg text-right">
              <p className="text-sm font-medium">Monto Total Solicitado:</p>
              <p className="text-2xl font-bold">
                {new Intl.NumberFormat('es-DO', {
                  style: 'currency',
                  currency: 'DOP',
                }).format(totalAmount)}
              </p>
            </div>

            <div>
              <Label htmlFor="supportingDocumentation">Adjuntar Documentos de Soporte</Label>
              <Input
                id="supportingDocumentation"
                name="supportingDocumentation"
                type="file"
                multiple
                onChange={handleFileChange}
                className="pt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Puede seleccionar múltiples archivos. Si no selecciona nuevos archivos, se
                conservarán los existentes.
              </p>
              {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  <p className="text-sm font-medium">Nuevos archivos seleccionados:</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {selectedFiles.map((file, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <File className="size-4" />
                        <span>
                          {file.name} ({Math.round(file.size / 1024)} KB)
                        </span>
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
                      <li
                        key={index}
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <File className="size-4 shrink-0" />
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="hover:underline truncate"
                          >
                            {decodeURIComponent(
                              url.split('/').pop() || `Documento ${index + 1}`
                            )}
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
