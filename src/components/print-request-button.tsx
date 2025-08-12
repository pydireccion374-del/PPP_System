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

export function PrintRequestButton({ request }: { request: BudgetRequest }) {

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
        
        body { 
          font-family: 'PT Sans', sans-serif;
          margin: 1.5cm; /* Reduced margins */
          font-size: 10pt; /* Reduced font size */
          line-height: 1.15;
          width: 21.59cm; /* Letter width */
          height: 27.94cm; /* Letter height */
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
        }
        th, td {
            border: 1px solid #ccc;
            padding: 4px; /* Reduced padding */
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .gap-4 { gap: 1rem; }
        .gap-8 { gap: 2rem; }
        .mb-1 { margin-bottom: 0.25rem; }
        .mb-2 { margin-bottom: 0.5rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mt-12 { margin-top: 3rem; }
        .font-bold { font-weight: 700; }
        .font-semibold { font-weight: 600; }
        .text-lg { font-size: 1.125rem; }
        .text-base { font-size: 1rem; }
        .text-sm { font-size: 0.875rem; }
        .text-xs { font-size: 0.75rem; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .mx-auto { margin-left: auto; margin-right: auto; }
        .pt-2 { padding-top: 0.5rem; }
        .border-t { border-top: 1px solid black; }
        .w-1\\/2 { width: 50%; }
        .flex { display: flex; }
        .justify-between { justify-content: space-between; }
        .items-center { align-items: center; }
        .h-10 { height: 2.5rem; }
        .my-4 { margin-top: 1rem; margin-bottom: 1rem; }
        hr { border: 0; border-top: 1px solid #e5e7eb; }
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
        <header className="flex justify-between items-center mb-4">
            <div className="h-10">
                <img src="https://uxkit.digital.gob.do/images/gob-icon.svg" alt="Logo del Gobierno" className="h-full" />
            </div>
            <div className="text-right">
                <h1 className="font-bold text-lg">Solicitud de Presupuesto</h1>
                <p className="text-sm">{request.id}</p>
            </div>
        </header>
        <main>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <h2 className="font-semibold mb-1">Área Solicitante</h2>
                    <p className="text-sm">{request.area}</p>
                </div>
                 <div className="text-right">
                    <h2 className="font-semibold mb-1">Fecha de Solicitud</h2>
                    <p className="text-sm">{new Date(request.createdAt).toLocaleDateString()}</p>
                </div>
                 <div>
                    <h2 className="font-semibold mb-1">Solicitante</h2>
                    <p className="text-sm">{request.requester.name}</p>
                </div>
                <div className="text-right">
                    <h2 className="font-semibold mb-1">Estado</h2>
                    <p className="text-sm">{request.status}</p>
                </div>
            </div>

            <hr className="my-4" />

            <div className="grid grid-cols-2 gap-4 mb-4">
                 <div>
                    <h2 className="font-semibold mb-1">Monto Solicitado</h2>
                    <p className="font-bold text-base">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</p>
                </div>
                {request.assignedAmount != null && (
                     <div className="text-right">
                        <h2 className="font-semibold mb-1">Monto Asignado</h2>
                        <p className="font-bold text-base">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.assignedAmount)}</p>
                    </div>
                )}
            </div>

             <div>
                <h2 className="font-semibold mb-1">Justificación</h2>
                <p className="text-sm">{request.justification}</p>
            </div>

             <hr className="my-4" />

            <div>
                <h2 className="font-semibold mb-2">Rubros Solicitados</h2>
                 <table>
                    <thead>
                        <tr>
                            <th>Cuenta presupuestaria</th>
                            <th>Rubro</th>
                            <th className="text-center">Cantidad</th>
                            <th className="text-right">Total (DOP)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {request.items.map((item, index) => (
                            <tr key={index}>
                                <td className="text-xs">{item.accountId}</td>
                                <td>{item.name}</td>
                                <td className="text-center">{item.quantity}</td>
                                <td className="text-right">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(item.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {request.comments.length > 0 && (
                 <>
                    <hr className="my-4" />
                    <div>
                        <h2 className="font-semibold mb-2">Comentarios</h2>
                        {request.comments.map((comment, index) => (
                            <div key={index} className="mb-2">
                                <p className="font-semibold">{comment.user.name}</p>
                                <p className="text-sm">{comment.text}</p>
                                <p className="text-xs">{new Date(comment.createdAt).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </>
            )}

        </main>
        <footer className="mt-12 text-center">
             <div className="grid grid-cols-2 gap-8">
                <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Firma Aprobador</div>
                </div>
                 <div>
                    <div className="border-t w-1/2 mx-auto pt-2 text-xs">Firma Solicitante</div>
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
               <div className="bg-white shadow-lg mx-auto" style={{width: '21.59cm', height: '27.94cm'}}>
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
