
'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import type { BudgetRequest } from '@/lib/types';
import { Separator } from './ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Logo } from './logo';
import { projects } from '@/lib/data';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';

export function PrintRequestButton({ request }: { request: BudgetRequest }) {

  if (request.status !== 'Approved') {
    return (
       <Button variant="ghost" size="icon" disabled>
          <Printer className="h-4 w-4" />
          <span className="sr-only">Imprimir</span>
       </Button>
    )
  }

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
        case 'Approved': return 'Aprobado';
        case 'Rejected': return 'Rechazado';
        case 'Pending': return 'Pendiente';
        case 'En revisión': return 'En revisión';
        case 'Modificación': return 'Modificación';
        case 'Archived': return 'Archivado';
        default: return status;
    }
  }
  
  const handlePrint = () => {
    const printContent = document.getElementById(`print-content-wrapper-${request.id}`);
    if (!printContent) return;

    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>Imprimir Solicitud</title>');
    // Injecting Tailwind and custom styles for print
    printWindow.document.write('<style>');
    printWindow.document.write(`
        @import url('https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        @page {
            size: letter;
            margin: 1cm;
        }

        body { 
          font-family: 'PT Sans', sans-serif;
          font-size: 10pt; 
          line-height: 1.2;
          color: black;
        }
        .print-container {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        .page-break {
            page-break-before: always;
        }
        header, footer {
            flex-shrink: 0;
            position: fixed;
            width: calc(100% - 2cm);
        }
        header {
          top: 0;
        }
        footer {
          bottom: 0;
        }
        main {
            margin-top: 150px;
            margin-bottom: 80px;
            flex-grow: 1;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 0.5rem;
            margin-bottom: 0.5rem;
            font-size: 9pt;
        }
        th, td {
            border: 1px solid #ccc;
            padding: 4px; 
            text-align: left;
            vertical-align: top;
        }
        th {
            background-color: #f2f2f2;
        }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        .gap-x-2 { column-gap: 0.5rem; }
        .gap-y-1 { row-gap: 0.25rem; }
        .gap-2 { gap: 0.5rem; }
        .gap-4 { gap: 1rem; }
        .gap-8 { gap: 2rem; }
        .mb-0 { margin-bottom: 0; }
        .mb-1 { margin-bottom: 0.25rem; }
        .mb-2 { margin-bottom: 0.5rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-12 { margin-top: 3rem; }
        .ml-2 { margin-left: 0.5rem; }
        .font-bold { font-weight: 700; }
        .font-semibold { font-weight: 600; }
        .font-light { font-weight: 300; }
        .tracking-wider { letter-spacing: 0.05em; }
        .tracking-wide { letter-spacing: 0.025em; }
        .text-lg { font-size: 1.125rem; }
        .text-xl { font-size: 1.25rem; }
        .text-base { font-size: 1rem; }
        .text-sm { font-size: 0.875rem; }
        .text-xs { font-size: 0.75rem; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .mx-auto { margin-left: auto; margin-right: auto; }
        .p-2 { padding: 0.5rem; }
        .pt-2 { padding-top: 0.5rem; }
        .pt-4 { padding-top: 1rem; }
        .border { border: 1px solid #ccc; }
        .border-t { border-top-width: 1px; border-top-style: solid; border-top-color: #ccc; }
        .rounded { border-radius: 0.25rem; }
        .w-1\\/2 { width: 50%; }
        .w-20 { width: 5rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .justify-between { justify-content: space-between; }
        .justify-center { justify-content: center; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .h-16 { height: 4rem; }
        .w-16 { width: 4rem; }
        .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
        .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
        .text-red-600 { color: #EE2A24; }
        .text-gob-blue { color: #003876; }
        .text-gob-grey { color: #555; }
        .text-gob-orange { color: #F58220; }
        
        .field-group {
            margin-bottom: 0.25rem;
        }
        .field-label {
            font-size: 8pt;
            font-weight: 600;
            margin-bottom: 2px;
            color: #333;
        }
        .field-box {
            border: 1px solid #ccc;
            padding: 4px 6px;
            border-radius: 4px;
            min-height: 20px;
            background-color: #f9f9f9;
        }
        .full-width {
            grid-column: 1 / -1;
        }
        .summary-section {
            margin-top: 1rem;
            padding: 0.5rem;
            border: 1px solid #eee;
            border-radius: 4px;
        }
        .summary-content {
            font-size: 9pt;
            min-height: 20px;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .no-print { display: none; }
    `);
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');

    printWindow.document.close();
    printWindow.focus(); 
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
  };
  
   const CommonHeader = () => (
    <header className="mb-2">
        <div className="flex items-start">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500.51 251.6" className="h-20">
                <defs>
                    <style>
                        {`
                            .cls-1-print-header { font-size: 31px; font-family: 'PT Sans', sans-serif; font-weight: bold; }
                            .cls-2-print-header { fill: #ed232a; }
                            .cls-3-print-header { fill: #003876; }
                        `}
                    </style>
                </defs>
                <g>
                    <g transform="scale(0.8) translate(0, 30)">
                        <path className="cls-3-print-header" d="M86.52,87.13l3.4-17.59L80.68,47.81,70.34,37s-.66-.53-.6-.5c16.57,7.2,29,26.75,31,50.42,0,0,0,.14,0,.14Zm-5.28,0-18.19-.07V37.5a3,3,0,0,1,.23.19c10.68,9.19,18,27.55,18,48.7,0,.25,0,.77,0,.77m19.48-.07-14.16,0s0-1.68-.07-2.62A74.15,74.15,0,0,0,86,75.8,73.81,73.81,0,0,0,74.81,42.86a38.61,38.61,0,0,0-5-6.27l-.07-.08s1.38.83,2.16,1.32c1.13.73,2.26,1.47,3.32,2.22A68.55,68.55,0,0,1,84,47.6c.17.17.77.79,1.43,1.52s1.37,1.57,1.9,2.2A57.23,57.23,0,0,1,93.4,60.2a50.57,50.57,0,0,1,2.67,5.64,68.68,68.68,0,0,1,4.61,20.59s0,.66,0,.66m0-.66h0m7.08-1.8-7-28.36L86.06,40.56s-4.35-3.09-6.83-4.78a18.68,18.68,0,0,0-1.74-1.06l.08,0A58.73,58.73,0,0,1,114.24,87v.07Zm-1.68,2.47s-.51-5.75-1.54-10.87a63.29,63.29,0,0,0-2.43-8.67,65.27,65.27,0,0,0-3.37-8.26C96,53.91,93.19,48.85,88.15,43.53a56.08,56.08,0,0,0-5.28-5c-1.34-1.11-2.52-2-3.39-2.58.51.3,1.15.68,2,1.14,1.49.86,3.27,1.92,5.17,3.2.86.57,1.65,1.19,2.54,1.85.19.15,2.88,2.23,5.52,4.73a66.12,66.12,0,0,1,5.71,6.25,64.52,64.52,0,0,1,7.15,11.15,62.57,62.57,0,0,1,5.11,14.26c.74,3.3,1.31,8.6,1.31,8.6Zm-5.36,0-14.16,0s0-1.68-.07-2.62A74.15,74.15,0,0,0,86,75.8,73.81,73.81,0,0,0,74.81,42.86a38.61,38.61,0,0,0-5-6.27l-.07-.08s1.38.83,2.16,1.32c1.13.73,2.26,1.47,3.32,2.22A68.55,68.55,0,0,1,84,47.6c.17.17.77.79,1.43,1.52s1.37,1.57,1.9,2.2A57.23,57.23,0,0,1,93.4,60.2a50.57,50.57,0,0,1,2.67,5.64,68.68,68.68,0,0,1,4.61,20.59s0,.66,0,.66m0-.66h0M50.27,37,39.93,47.83,30.69,69.56l3.4,17.6L19.82,87.1l0-.13c2.07-23.68,14.46-43.23,31-50.44a6.88,6.88,0,0,1-.6.5M39.37,87.19v-.78c0-21.15,7.28-39.51,18-48.71l.23-.19V87.12Zm-19.44-.72h0M50.84,36.6a38,38,0,0,0-5,6.27,74,74,0,0,0-11.19,33,74.74,74.74,0,0,0-.49,8.7c0,1-.07,2.63-.07,2.63l-14.17,0s0-.58,0-.64h0a68.8,68.8,0,0,1,4.62-20.6,52.32,52.32,0,0,1,2.66-5.64,58,58,0,0,1,6.13-8.88c.52-.63,1.24-1.48,1.9-2.21s1.25-1.34,1.43-1.52a68.55,68.55,0,0,1,8.76-7.55c1.06-.75,2.19-1.49,3.32-2.21.77-.5,2.15-1.33,2.15-1.33Zm-9.45-.81c-2.49,1.69-6.84,4.78-6.84,4.78L19.86,56.29,12.39,87.13l-6,0v-.06A58.73,58.73,0,0,1,43,34.76l.08,0a19.43,19.43,0,0,0-1.73,1.06m-8.92,7.75c-5,5.33-7.85,10.38-10.59,15.78a65.45,65.45,0,0,0-3.38,8.26,67.17,67.17,0,0,0-2.43,8.67c-1,5.13-1.54,10.87-1.54,10.87H6.67s.56-5.3,1.31-8.6a61.87,61.87,0,0,1,5.1-14.26,64.86,64.86,0,0,1,7.16-11.16A66,66,0,0,1,26,46.85c2.64-2.5,5.33-4.58,5.52-4.72.89-.67,1.68-1.28,2.53-1.86,1.91-1.28,3.69-2.33,5.18-3.19.8-.46,1.45-.84,2-1.15-.86.6-2,1.48-3.39,2.59a57.17,57.17,0,0,0-5.27,5M19.93,86.47h0M50.84,36.6a38,38,0,0,0-5,6.27,74,74,0,0,0-11.19,33,74.74,74.74,0,0,0-.49,8.7c0,1-.07,2.63-.07,2.63l-14.17,0s0-.58,0-.64h0a68.8,68.8,0,0,1,4.62-20.6,52.32,52.32,0,0,1,2.66-5.64,58,58,0,0,1,6.13-8.88c.52-.63,1.24-1.48,1.9-2.21s1.25-1.34,1.43-1.52a68.55,68.55,0,0,1,8.76-7.55c1.06-.75,2.19-1.49,3.32-2.21.77-.5,2.15-1.33,2.15-1.33ZM70.87,17H49.63a.36.36,0,0,1-.35-.36v-.81a.35.35,0,0,1,.35-.35H70.87a.35.35,0,0,1,.36.35v.81a.36.36,0,0,1-.36.36m0,16H49.63a.36.36,0,0,1-.35-.36V31.9a.36.36,0,0,1,.35-.36H70.87a.36.36,0,0,1,.36.36v.81a.36.36,0,0,1-.36.36M117,92.8H3.58a.36.36,0,0,1-.36-.35v-1a.36.36,0,0,1,.36-.35H117a.35.35,0,0,1,.35.35v1a.35.35,0,0,1-.35.35M58.28,4.34H58a.08.08,0,0,1-.08-.08V3.44A.08.08,0,0,1,58,3.36h.33a.08.08,0,0,1,.07.08v.82a.08.08,0,0,1-.07.08m4.3,0h-.33a.09.09,0,0,1-.08-.08V3.44a.09.09,0,0,1,.08-.08h.33a.08.08,0,0,1,.07.08v.82a.08.08,0,0,1-.07.08m-4.71-.09h4.78v.26H57.87Zm2.59-3.18h-.38A.09.09,0,0,1,60,1V.1a.09.09,0,0,1,.1-.1h.38a.09.09,0,0,1,.1.1V1a.09.09,0,0,1-.1.1m-.33,5.55V1.07h.29V6.62Zm-8.07,7.84v0a8.22,8.22,0,1,1,16.43,0v.07ZM70.58,17H49.94a.63.63,0,0,1-.63-.63v-.18a.63.63,0,0,1,.63-.63H70.58a.64.64,0,0,1,.64.63v.18a.64.64,0,0,1-.64.63m0,16.1H49.94a.64.64,0,0,1-.63-.64v-.17a.64.64,0,0,1,.63-.64H70.58a.64.64,0,0,1,.64.64v.17a.64.64,0,0,1-.64.64m-9.27-2.81H59.24a.63.63,0,0,1-.63-.63v-11a.63.63,0,0,1,.63-.63h2.07a.64.64,0,0,1,.64.63V29.61a.64.64,0,0,1-.64.63m5.37,0H64.62a.63.63,0,0,1-.64-.63v-11a.63.63,0,0,1,.64-.63h2.06a.63.63,0,0,1,.64.63V29.61a.63.63,0,0,1-.64.63m-10.77,0H53.84a.64.64,0,0,1-.64-.63v-11a.64.64,0,0,1,.64-.63h2.07a.64.64,0,0,1,.64.63V29.61a.64.64,0,0,1-.64.63m24.91,61.6V89.33a.54.54,0,0,1,.53-.54h5a.54.54,0,0,1,.53.54v2.33Zm5.44,8.94H81.45a.64.64,0,0,1-.63-.64V95.33a.63.63,0,0,1,.63-.63h4.81a.64.64,0,0,1,.64.63v4.81a.64.64,0,0,1-.64.64m14-8.94V89.33a.54.54,0,0,1,.54-.54h5a.53.53,0,0,1,.53.54v2.33Zm5.44,8.94h-4.8a.64.64,0,0,1-.64-.64V95.33a.63.63,0,0,1,.64-.63h4.8a.63.63,0,0,1,.64.63v4.81a.64.64,0,0,1-.64.64m-72-9.13V89.32a.54.54,0,0,1,.54-.54h5a.54.54,0,0,1,.54.54v2.51Zm5.45,9.12H34.32a.63.63,0,0,1-.63-.63V95.33a.63.63,0,0,1,.63-.64h4.81a.64.64,0,0,1,.64.64v4.81a.64.64,0,0,1-.64.63M14.24,91.65V89.32a.54.54,0,0,1,.54-.54h5a.54.54,0,0,1,.54.54v2.51Zm5.45,9.12h-4.8a.63.63,0,0,1-.64-.63V95.33a.63.63,0,0,1,.64-.64h4.8a.63.63,0,0,1,.64.64v4.81a.63.63,0,0,1-.64.63m37.56-9.12V89.32a.53.53,0,0,1,.53-.54h5a.54.54,0,0,1,.53.54v2.51Zm5.45,9.12H57.89a.63.63,0,0,1-.64-.63V95.33a.63.63,0,0,1,.64-.64H62.7a.63.63,0,0,1,.63.64v4.81a.63.63,0,0,1-.63.63m54.05-8H3.87a.64.64,0,0,1-.64-.64v-.38a.64.64,0,0,1,.64-.63H116.75a.63.63,0,0,1,.64.63v.38a.63.63,0,0,1-.64.64m0,13.36H3.86a.64.64,0,0,1-.64-.64v-2.67a.64.64,0,0,1,.64-.63H116.75a.63.63,0,0,1,.64.63v2.67a.64.64,0,0,1-.64.64"/>
                    </g>
                    <g transform="translate(150, 80)">
                        <text className="cls-1-print-header cls-3-print-header" transform="translate(0 35)">GOBIERNO DE LA</text>
                        <text className="cls-1-print-header cls-3-print-header" transform="translate(0 70)">REPÚBLICA DOMINICANA</text>
                        <rect className="cls-2-print-header" x="0" y="79.03" width="400" height="5.37"/>
                        <text className="cls-1-print-header cls-2-print-header" transform="translate(0 115)">MINISTERIO DE CULTURA</text>
                    </g>
                </g>
            </svg>
        </div>
        <div className="mt-4">
            <h1 className="font-bold text-xl text-center">Formulario de Solicitud de Presupuesto</h1>
        </div>
    </header>
  );

  const CommonFooter = () => (
     <footer className="text-center pt-2">
        <div className="text-center text-xs pt-2 border-t mt-4">
            <div className="flex flex-col justify-center items-center">
            <p className="text-gob-blue mb-0">
                Av. George Washington esq. Presidente Vicini Burgos, Santo Domingo, República Dominicana.
            </p>
            <div className="flex justify-center items-center">
                <p className="text-gob-grey">Teléfono: 809-221-4141</p>
                <p className="font-bold text-gob-orange ml-2">CULTURA.GOB.DO</p>
            </div>
            </div>
        </div>
    </footer>
  );

  const PrintContent = () => {
    const [formattedCreatedAt, setFormattedCreatedAt] = useState('');
    const [formattedStartDate, setFormattedStartDate] = useState('');
    const [formattedEndDate, setFormattedEndDate] = useState('');
    const [formattedMilestoneDates, setFormattedMilestoneDates] = useState<string[][]>([]);


    useEffect(() => {
        setFormattedCreatedAt(format(new Date(request.createdAt), 'dd/MM/yyyy'));
        if (request.startDate) {
            setFormattedStartDate(format(new Date(request.startDate), 'dd/MM/yyyy'));
        }
        if (request.endDate) {
            setFormattedEndDate(format(new Date(request.endDate), 'dd/MM/yyyy'));
        }
        if (request.milestones) {
            setFormattedMilestoneDates(
                request.milestones.map(m => [
                    format(new Date(m.startDate), 'dd/MM/yyyy'),
                    format(new Date(m.endDate), 'dd/MM/yyyy'),
                ])
            );
        }
    }, [request]);

    return (
        <div className="print-container">
            <CommonHeader />
            <main>
                <div className="grid grid-cols-3 gap-x-2 gap-y-1 mb-2">
                     <div className="field-group">
                        <div className="field-label">ID de Solicitud</div>
                        <div className="field-box">{request.id}</div>
                    </div>
                    <div className="field-group">
                        <div className="field-label">Estado</div>
                        <div className="field-box">{translateStatus(request.status)}</div>
                    </div>
                    <div className="field-group">
                        <div className="field-label">Fecha de Solicitud</div>
                        <div className="field-box">{formattedCreatedAt || '...'}</div>
                    </div>
    
                    <div className="full-width grid grid-cols-2 gap-x-2">
                        <div className="field-group">
                            <div className="field-label">Área Solicitante</div>
                            <div className="field-box">{request.area}</div>
                        </div>
                        <div className="field-group">
                            <div className="field-label">Gestor del Presupuesto</div>
                            <div className="field-box">{request.requester.name}</div>
                        </div>
                    </div>
                    
                     <div className="field-group full-width">
                        <div className="field-label">Proyecto</div>
                        <div className="field-box">{request.offSchedule ? request.projectName : request.proyecto || 'N/A'}</div>
                    </div>
                     
                     {(request.startDate || request.endDate) && (
                        <div className="field-group full-width">
                          <div className="field-label">Período de Ejecución</div>
                           <div className='grid grid-cols-2 gap-2'>
                              <div className="field-group">
                                  <div className="field-label">Fecha de Inicio</div>
                                  <div className="field-box">{formattedStartDate || 'N/A'}</div>
                              </div>
                              <div className="field-group">
                                  <div className="field-label">Fecha de Finalización</div>
                                  <div className="field-box">{formattedEndDate || 'N/A'}</div>
                              </div>
                           </div>
                        </div>
                     )}
                     
                     <div className="field-group full-width">
                        <div className="field-label">Justificación</div>
                        <div className="field-box" style={{minHeight: '40px'}}>{request.justification}</div>
                    </div>
                </div>
    
                <div className="my-2" style={{borderTop: '1px solid #ccc'}}></div>
                
                <div>
                    <h2 className="font-semibold mb-1 text-base">Desglose de Rubros</h2>
                     <div className="grid grid-cols-2 gap-2 mb-2">
                        <div className="field-group">
                            <div className="field-label">Monto Solicitado (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(request.amount)}</div>
                        </div>
                         <div className="field-group">
                            <div className="field-label">Monto Aprobado (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(request.approvedAmount ?? request.amount)}</div>
                        </div>
                    </div>
                     <table>
                        <thead>
                            <tr>
                                <th>Auxiliar</th>
                                <th>Denominación</th>
                                <th>Detalle</th>
                                <th className="text-center">Cantidad</th>
                                <th className="text-right">Precio Unit. (DOP)</th>
                                <th className="text-right">Total (DOP)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {request.items.map((item, index) => (
                                <tr key={index}>
                                    <td className="text-xs">{item.accountId}</td>
                                    <td>{item.name}</td>
                                    <td>{item.detail}</td>
                                    <td className="text-center">{item.quantity}</td>
                                    <td className="text-right">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(item.unitPrice)}</td>
                                    <td className="text-right">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(item.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <div className="grid grid-cols-2 gap-8 mt-12">
                    <div>
                        <div className="border-t w-1/2 mx-auto pt-2 text-xs text-center">Firma Aprobador</div>
                    </div>
                     <div>
                        <div className="border-t w-1/2 mx-auto pt-2 text-xs text-center">Gestor del Presupuesto</div>
                    </div>
                 </div>
            </main>
            {request.offSchedule && (
               <>
                <div className="page-break"></div>
                 <main style={{ marginTop: '1cm', marginBottom: '1cm' }}>
                    
                    <div className="summary-section mb-2">
                        {request.antecedentes && <div className="mb-2"><strong className="field-label">Antecedentes:</strong><p className="summary-content">{request.antecedentes}</p></div>}
                        {request.vinculacionPPP && <div><strong className="field-label">Vinculación a otros PPP:</strong><p className="summary-content">{request.vinculacionPPP}</p></div>}
                    </div>
                    
                    <div className="summary-section mb-2">
                        {request.general && <div className="mb-2"><strong className="field-label">General:</strong><p className="summary-content">{request.general}</p></div>}
                        {request.especificos && <div><strong className="field-label">Específicos:</strong><p className="summary-content">{request.especificos}</p></div>}
                    </div>
    
                    <div className="summary-section mb-2">
                        {request.actividades && <div className="mb-2"><strong className="field-label">Actividades:</strong><p className="summary-content">{request.actividades}</p></div>}
                        {request.modeloIntervencion && <div><strong className="field-label">Modelo de Intervención:</strong><p className="summary-content">{request.modeloIntervencion}</p></div>}
                    </div>
                    
                    <div className="summary-section mb-2">
                        {request.alcance && <div><p className="summary-content">{request.alcance}</p></div>}
                    </div>
    
                    <div className="summary-section mb-2">
                        {request.milestones && request.milestones.length > 0 ? (
                             <table>
                                <thead>
                                    <tr>
                                        <th>Actividad</th>
                                        <th className="text-center">Inicio</th>
                                        <th className="text-center">Fin</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {request.milestones.map((milestone, index) => (
                                        <tr key={index}>
                                            <td>{milestone.activity}</td>
                                            <td className="text-center">{formattedMilestoneDates[index]?.[0] || '...'}</td>
                                            <td className="text-center">{formattedMilestoneDates[index]?.[1] || '...'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : <p className="text-xs text-center">No se definieron hitos.</p>}
                    </div>
                    
                    <div className="summary-section mb-2">
                         <div className="grid grid-cols-3 gap-2">
                            {request.responsable && <div><strong className="field-label">Responsable:</strong><p className="summary-content">{request.responsable}</p></div>}
                            {request.supervisor && <div><strong className="field-label">Supervisor:</strong><p className="summary-content">{request.supervisor}</p></div>}
                            {request.areasInvolucradas && <div><strong className="field-label">Áreas Involucradas:</strong><p className="summary-content">{request.areasInvolucradas}</p></div>}
                        </div>
                    </div>
                </main>
               </>
            )}
            <CommonFooter />
        </div>
      )
  }

  return (
    <>
      <div id={`print-content-wrapper-${request.id}`} className="hidden">
        <PrintContent />
      </div>
       <Dialog>
        <DialogTrigger asChild>
            <Button variant="outline" className="no-print h-9 w-9 p-0" onClick={(e) => e.stopPropagation()}>
                <Printer className="h-4 w-4" />
                <span className="sr-only">Imprimir / Previsualizar</span>
            </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
            <DialogHeader>
            <DialogTitle>Previsualización de Impresión</DialogTitle>
            </DialogHeader>
            <div className="flex-grow overflow-auto border rounded-lg p-4 bg-gray-100">
               <div className="bg-white shadow-lg mx-auto" style={{width: '21.59cm', minHeight: '27.94cm', padding: '1cm'}}>
                  <PrintContent />
               </div>
            </div>
            <DialogFooter className="no-print">
            <DialogClose asChild>
                <Button variant="secondary">Cerrar</Button>
            </DialogClose>
            <Button onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Imprimir
            </Button>
            </DialogFooter>
        </DialogContent>
        </Dialog>
    </>
  );
}
