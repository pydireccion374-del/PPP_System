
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
import { MinistryLogo } from './ministry-logo';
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
        
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/Artifex-CF-Extra-Light.otf') format('opentype');
          font-weight: 200;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/Artifex-CF-Light.otf') format('opentype');
          font-weight: 300;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/fonnts.com-Artifex-CF-Book-.otf') format('opentype');
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/fonnts.com-Artifex-CF-.otf') format('opentype');
          font-weight: 500;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/fonnts.com-Artifex-CF-Demi-Bold.otf') format('opentype');
          font-weight: 600;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/fonnts.com-Artifex-CF-Extra-Bold.otf') format('opentype');
          font-weight: 800;
          font-style: normal;
        }
        @font-face {
          font-family: 'Artifex-CF';
          src: url('/fonts/fonnts.com-Artifex-CF-Heavy.otf') format('opentype');
          font-weight: 900;
          font-style: normal;
        }
        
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
        .font-normal { font-weight: 400; }
        .font-light { font-weight: 300; }
        .font-extralight { font-weight: 200; }
        .font-medium { font-weight: 500; }
        .font-artifex { font-family: 'Artifex-CF', serif; }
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
        .w-24 { width: 6rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .items-start { align-items: flex-start; }
        .justify-between { justify-content: space-between; }
        .justify-center { justify-content: center; }
        .items-center { align-items: center; }
        .items-start { align-items: flex-start; }
        .h-16 { height: 4rem; }
        .w-16 { width: 4rem; }
        .my-1 { margin-top: 0.25rem; margin-bottom: 0.25rem; }
        .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
        .text-red-600 { color: #DC2626; }
        .text-primary { color: hsl(211, 100%, 23%); }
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
        <div className="flex items-start gap-4">
            <MinistryLogo className="h-24 w-24 text-primary" />
            <div className="flex flex-col items-start pt-2">
                <p className="font-artifex text-sm font-extralight text-primary tracking-wider" style={{ opacity: 0.8 }}>GOBIERNO DE LA</p>
                <p className="font-artifex text-lg font-medium text-primary tracking-wider">REPÚBLICA DOMINICANA</p>
                <hr className="w-24 my-1 border-red-600 border-t-2" />
                <p className="font-artifex text-lg font-medium text-red-600 tracking-wider">MINISTERIO DE CULTURA</p>
            </div>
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
