'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Briefcase,
  Building2,
  CalendarOff,
  FileText,
  Home,
  Layers,
  LayoutDashboard,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import type { AreaDetails, BudgetRequest, Project } from '@/lib/types';

interface GlobalCommandPaletteProps {
  areas: AreaDetails[];
  projects: Project[];
  requests: BudgetRequest[];
}

export function GlobalCommandPalette({
  areas,
  projects,
  requests,
}: GlobalCommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const withYearParam = (href: string) => {
    if (!yearParam) return href;
    const sep = href.includes('?') ? '&' : '?';
    return `${href}${sep}year=${encodeURIComponent(yearParam)}`;
  };

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const activeRequests = useMemo(
    () => requests.filter((r) => r.status !== 'Archived').slice(0, 25),
    [requests]
  );

  const visibleProjects = useMemo(() => {
    const filtered =
      yearParam && yearParam !== 'all'
        ? projects.filter((p) => p.year?.toString() === yearParam)
        : projects;
    return filtered.slice(0, 25);
  }, [projects, yearParam]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-9 gap-2 text-muted-foreground hover:text-foreground px-2.5 sm:px-3"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="hidden md:inline text-xs">Buscar en el sistema...</span>
        <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden p-0 shadow-lg max-w-xl">
          <DialogTitle className="sr-only">Búsqueda global</DialogTitle>
          <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-4 [&_[cmdk-input-wrapper]_svg]:w-4 [&_[cmdk-input]]:h-11 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-2.5">
            <CommandInput placeholder="Buscar solicitudes, áreas, proyectos o ir a..." />
            <CommandList className="max-h-[380px]">
              <CommandEmpty>No se encontraron coincidencias.</CommandEmpty>

              <CommandGroup heading="Accesos Rápidos">
                <CommandItem value="inicio monitoreo de poa seguimiento" onSelect={() => navigate(withYearParam('/'))}>
                  <Home className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Monitoreo de POA</span>
                </CommandItem>
                <CommandItem value="dashboard principal solicitudes" onSelect={() => navigate(withYearParam('/requests'))}>
                  <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Dashboard Principal</span>
                </CommandItem>
                <CommandItem value="nueva solicitud poa crear" onSelect={() => navigate(withYearParam('/requests/new'))}>
                  <PlusCircle className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Nueva Solicitud POA</span>
                </CommandItem>
                <CommandItem value="nuevo proyecto fuera de poa crear" onSelect={() => navigate(withYearParam('/requests/new-off-schedule'))}>
                  <CalendarOff className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Proyecto Fuera de POA</span>
                </CommandItem>
                <CommandItem value="catalogo de proyectos" onSelect={() => navigate(withYearParam('/projects'))}>
                  <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Catálogo de Proyectos</span>
                </CommandItem>
                <CommandItem value="ejercicios presupuestarios" onSelect={() => navigate(withYearParam('/exercises'))}>
                  <Layers className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Ejercicios Presupuestarios</span>
                </CommandItem>
                <CommandItem value="papelera archivadas" onSelect={() => navigate(withYearParam('/requests/trash'))}>
                  <Trash2 className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Papelera de Solicitudes</span>
                </CommandItem>
              </CommandGroup>

              {activeRequests.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Solicitudes Recientes">
                    {activeRequests.map((req) => {
                      const title = req.offSchedule ? req.projectName : req.proyecto;
                      return (
                        <CommandItem
                          key={req.id}
                          value={`${req.id} ${title || ''} ${req.area} ${req.requester.name}`}
                          onSelect={() => navigate(`/requests/${req.id}`)}
                        >
                          <FileText className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                          <div className="flex items-center justify-between gap-2 w-full min-w-0">
                            <div className="truncate">
                              <span className="font-mono text-xs font-semibold mr-2">{req.id}</span>
                              <span className="text-sm">{title || 'Sin título'}</span>
                            </div>
                            <span className="text-xs text-muted-foreground shrink-0">{req.area}</span>
                          </div>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </>
              )}

              {areas.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Áreas Institucionales">
                    {areas.map((area) => (
                      <CommandItem
                        key={area.id}
                        value={`area ${area.name}`}
                        onSelect={() =>
                          navigate(withYearParam(`/dashboard/${encodeURIComponent(area.name)}`))
                        }
                      >
                        <Building2 className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{area.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {visibleProjects.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Proyectos">
                    {visibleProjects.map((proj) => (
                      <CommandItem
                        key={proj.id}
                        value={`proyecto ${proj.name} ${proj.area}`}
                        onSelect={() => navigate(withYearParam('/projects'))}
                      >
                        <Briefcase className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="flex items-center justify-between gap-2 w-full min-w-0">
                          <span className="truncate">{proj.name}</span>
                          {proj.year && (
                            <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                              {proj.year}
                            </span>
                          )}
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
