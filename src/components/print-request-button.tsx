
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

export function PrintRequestButton({ request }: { request: BudgetRequest }) {

  const translateStatus = (status: BudgetRequest['status']) => {
    switch (status) {
        case 'Approved': return 'Aprobado';
        case 'Rejected': return 'Rechazado';
        case 'Pending': return 'Pendiente';
        case 'En revisión': return 'En revisión';
        case 'Requiere Modificación': return 'Requiere Modificación';
        case 'Archived': return 'Archivado';
        default: return status;
    }
  }
  
  const selectedProject = request.proyecto ? projects.find(p => p.name === request.proyecto) : null;
  const committedBudgetForProject = 0; // In a real scenario, this would be calculated.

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
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .gap-1 { gap: 0.25rem; }
        .gap-2 { gap: 0.5rem; }
        .gap-4 { gap: 1rem; }
        .gap-8 { gap: 2rem; }
        .mb-1 { margin-bottom: 0.25rem; }
        .mb-2 { margin-bottom: 0.5rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-12 { margin-top: 3rem; }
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
        .border-t { border-top: 1px solid black; }
        .w-1\\/2 { width: 50%; }
        .w-20 { width: 5rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .justify-between { justify-content: space-between; }
        .items-center { align-items: center; }
        .h-10 { height: 2.5rem; }
        .w-10 { width: 2.5rem; }
        .h-16 { height: 4rem; }
        .w-16 { width: 4rem; }
        .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
        .my-4 { margin-top: 1rem; margin-bottom: 1rem; }
        .text-red-600 { color: #DC2626; }
        hr { border: 0; border-top-width: 2px; border-top-style: solid; border-color: #e5e7eb; }
        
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
             <div className="flex items-center gap-4">
                <div className="h-16 w-16">
                    <img src="https://uxkit.digital.gob.do/images/gob-icon.svg" alt="Logo del Gobierno" className="h-full w-full" />
                </div>
                <div className="flex flex-col text-left">
                    <span className="text-xs font-light tracking-wider">GOBIERNO DE LA</span>
                    <span className="text-base font-bold tracking-wide">REPÚBLICA DOMINICANA</span>
                    <hr className="w-full my-1" style={{borderColor: '#DC2626', borderTopWidth: '2px'}} />
                    <span className="text-base font-bold text-red-600">MINISTERIO DE</span>
                    <span className="text-base font-bold text-red-600">CULTURA</span>
                </div>
            </div>
             <div className="mt-4">
                <h1 className="font-bold text-xl text-center">Formulario de Solicitud de Presupuesto</h1>
            </div>
        </header>
        <main>
            <div className="grid grid-cols-3 gap-2 mb-2">
                 <div className="field-group">
                    <div className="field-label">ID de Solicitud</div>
                    <div className="field-box">{request.id}</div>
                </div>
                 <div className="field-group">
                    <div className="field-label">Fecha de Solicitud</div>
                    <div className="field-box">{new Date(request.createdAt).toLocaleDateString()}</div>
                </div>
                 <div className="field-group">
                    <div className="field-label">Estado</div>
                    <div className="field-box">{translateStatus(request.status)}</div>
                </div>
                 <div className="grid grid-cols-2 gap-2 full-width">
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
                 <div className="field-group full-width">
                    <div className="field-label">Justificación</div>
                    <div className="field-box" style={{minHeight: '40px'}}>{request.justification}</div>
                </div>
            </div>
            
             {selectedProject && selectedProject.assignedAmount != null && (
                <>
                <hr className="my-2" />
                <div>
                     <h2 className="font-semibold mb-1 text-base">Información del Proyecto</h2>
                     <div className="grid grid-cols-2 gap-2">
                        <div className="field-group">
                            <div className="field-label">Presupuesto Asignado al Proyecto (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(selectedProject.assignedAmount)}</div>
                        </div>
                        <div className="field-group">
                            <div className="field-label">Presupuesto Comprometido (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(committedBudgetForProject)}</div>
                        </div>
                    </div>
                </div>
                </>
             )}


            <hr className="my-2" />
            
            <div>
                <h2 className="font-semibold mb-1 text-base">Desglose de Rubros</h2>
                 <div className="grid grid-cols-2 gap-2 mb-2">
                     <div className="field-group">
                        <div className="field-label">Monto Solicitado (DOP)</div>
                        <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</div>
                    </div>
                    {request.assignedAmount != null && (
                         <div className="field-group">
                            <div className="field-label">Monto Asignado (DOP)</div>
                            <div className="field-box font-bold">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.assignedAmount)}</div>
                        </div>
                    )}
                </div>
                 <table>
                    <thead>
                        <tr>
                            <th>Código</th>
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
                                <td className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.unitPrice)}</td>
                                <td className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </main>
        <footer className="mt-12 text-center">
             <div className="grid grid-cols-2 gap-8">
                <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Firma Aprobador</div>
                </div>
                 <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Gestor del Presupuesto</div>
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

    