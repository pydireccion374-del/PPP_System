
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

export function PrintRequestButton({ request }: { request: BudgetRequest }) {

  if (request.status !== 'Approved') {
    return null;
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
  
  const selectedProject = request.proyecto ? projects.find(p => p.name === request.proyecto) : null;
  
  const handlePrint = () => {
    const printContent = document.getElementById('print-content-wrapper');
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
          counter-reset: page;
        }
        .print-container {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        header, footer {
            flex-shrink: 0;
        }
        main {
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
        .page-number {
            position: fixed;
            bottom: 0;
            right: 0;
            font-size: 8pt;
        }
        .page-number::after {
            counter-increment: page;
            content: "Página " counter(page);
        }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        .gap-x-2 { column-gap: 0.5rem; }
        .gap-y-1 { row-gap: 0.25rem; }
        .gap-2 { gap: 0.5rem; }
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
        .pt-2 { padding-top: 0.5rem; }
        .pt-4 { padding-top: 1rem; }
        .border-t { border-top-width: 1px; border-top-style: solid; border-top-color: #ccc; }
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
    `);
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');

    printWindow.document.close();
    printWindow.focus(); 
    
    // Use timeout to ensure styles are loaded
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
  };

  const PrintContent = () => (
     <div className="print-container">
        <header className="mb-2">
             <div className="flex items-start gap-4">
                <div className="h-16 w-16 flex-shrink-0">
                    <img src="https://www.cultura.gob.do/images/theme/logo-cultura-fondo-claro.png" alt="Logo del Ministerio de Cultura" className="h-full w-full" />
                </div>
                <div className="flex flex-col text-left">
                    <span className="text-xs font-light tracking-wider text-gob-blue">GOBIERNO DE LA</span>
                    <span className="text-base font-bold tracking-wide text-gob-blue">REPÚBLICA DOMINICANA</span>
                    <div className="w-20 my-1" style={{borderTop: '2px solid #EE2A24'}}></div>
                    <span className="text-base font-bold text-red-600 tracking-wide">MINISTERIO DE</span>
                    <span className="text-base font-bold text-red-600 tracking-wide">CULTURA</span>
                </div>
            </div>
             <div className="mt-4">
                <h1 className="font-bold text-xl text-center">Formulario de Solicitud de Presupuesto</h1>
            </div>
        </header>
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
                    <div className="field-box">{format(new Date(request.createdAt), 'dd/MM/yyyy')}</div>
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
                    <div className="field-box">{request.proyecto || 'N/A'}</div>
                </div>
                 
                 {(request.startDate || request.endDate) && (
                    <div className="field-group full-width">
                      <div className="field-label">Período de Ejecución</div>
                       <div className='grid grid-cols-2 gap-2'>
                          <div className="field-group">
                              <div className="field-label">Fecha de Inicio</div>
                              <div className="field-box">{request.startDate ? format(new Date(request.startDate), 'dd/MM/yyyy') : 'N/A'}</div>
                          </div>
                          <div className="field-group">
                              <div className="field-label">Fecha de Finalización</div>
                              <div className="field-box">{request.endDate ? format(new Date(request.endDate), 'dd/MM/yyyy') : 'N/A'}</div>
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
                    {selectedProject && selectedProject.assignedAmount != null && (
                         <div className="field-group">
                            <div className="field-label">Presupuesto Asignado del Proyecto (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(selectedProject.assignedAmount)}</div>
                        </div>
                    )}
                     <div className="field-group">
                        <div className="field-label">Monto Solicitado (DOP)</div>
                        <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(request.amount)}</div>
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
        </main>
        <footer className="text-center pt-2">
             <div className="page-number"></div>
             <div className="grid grid-cols-2 gap-8 mt-12">
                <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Firma Aprobador</div>
                </div>
                 <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Gestor del Presupuesto</div>
                </div>
             </div>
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
    </div>
  )

  return (
    <>
      <div id="print-content-wrapper" className="hidden">
        <PrintContent />
      </div>
       <Dialog>
        <DialogTrigger asChild>
            <Button variant="outline" className="no-print">
                <Printer className="mr-2 h-4 w-4" />
                Imprimir / Previsualizar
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

    