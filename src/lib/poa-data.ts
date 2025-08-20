import type { QuarterlyData } from '@/lib/types';

export const q1Data: Record<string, Partial<QuarterlyData>> = {
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Generación de reporte de gestión de información': { programmed: 0.25, executed: 0.25, status: 'Completado' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Transparencia en Procedimientos de compras': { programmed: 0.2375, executed: 0.24, status: 'Completado' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Gestión de solicitudes SAIP': { programmed: 0.2425, executed: 0.24, status: 'Completado' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Actualización del Portal de Transparencia': { programmed: 0.245, executed: 0.25, status: 'Completado' },
};

export const q2Data: Record<string, Partial<QuarterlyData>> = {
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Generación de reporte de gestión de información': { programmed: 0.25, executed: 0.25, status: 'En Ejecución' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Transparencia en Procedimientos de compras': { programmed: 0.2375, executed: 0.24, status: 'En Ejecución' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Gestión de solicitudes SAIP': { programmed: 0.2425, executed: 0.24, status: 'En Ejecución' },
    'Programa de fortalecimiento a la Transparencia y Acceso a la Información/Actualización del Portal de Transparencia': { programmed: 0.245, executed: 0.25, status: 'En Ejecución' },
};
