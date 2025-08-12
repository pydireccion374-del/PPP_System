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
          margin: 2.54cm; /* Normal margins */
          font-size: 12pt; /* Equivalent to 12pt */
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
            margin-top: 1rem;
            margin-bottom: 1rem;
        }
        th, td {
            border: 1px solid #ccc;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .gap-8 { gap: 2rem; }
        .gap-16 { gap: 4rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mb-8 { margin-bottom: 2rem; }
        .mt-16 { margin-top: 4rem; }
        .font-bold { font-weight: 700; }
        .font-semibold { font-weight: 600; }
        .text-2xl { font-size: 1.5rem; }
        .text-xl { font-size: 1.25rem; }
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
        .my-8 { margin-top: 2rem; margin-bottom: 2rem; }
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
        <header className="flex justify-between items-center mb-8">
            <Logo />
            <div className="text-right">
                <h1 className="font-bold text-2xl">Solicitud de Presupuesto</h1>
                <p>{request.id}</p>
            </div>
        </header>
        <main>
            <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <h2 className="font-semibold mb-2">Área Solicitante</h2>
                    <p>{request.area}</p>
                </div>
                 <div className="text-right">
                    <h2 className="font-semibold mb-2">Fecha de Solicitud</h2>
                    <p>{new Date(request.createdAt).toLocaleDateString()}</p>
                </div>
                 <div>
                    <h2 className="font-semibold mb-2">Solicitante</h2>
                    <p>{request.requester.name}</p>
                </div>
                <div className="text-right">
                    <h2 className="font-semibold mb-2">Estado</h2>
                    <p>{request.status}</p>
                </div>
            </div>

            <hr className="my-8" />

            <div className="grid grid-cols-2 gap-8 mb-8">
                 <div>
                    <h2 className="font-semibold mb-2">Monto Solicitado</h2>
                    <p className="font-bold text-xl">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.amount)}</p>
                </div>
                {request.assignedAmount != null && (
                     <div className="text-right">
                        <h2 className="font-semibold mb-2">Monto Asignado</h2>
                        <p className="font-bold text-xl">{new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(request.assignedAmount)}</p>
                    </div>
                )}
            </div>

             <div>
                <h2 className="font-semibold mb-2">Justificación</h2>
                <p>{request.justification}</p>
            </div>

             <hr className="my-8" />

            <div>
                <h2 className="font-semibold mb-4">Rubros Solicitados</h2>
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
                                <td>{item.accountId}</td>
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
                    <hr className="my-8" />
                    <div>
                        <h2 className="font-semibold mb-4">Comentarios</h2>
                        {request.comments.map((comment, index) => (
                            <div key={index} className="mb-4">
                                <p className="font-semibold">{comment.user.name}</p>
                                <p className="text-sm">{comment.text}</p>
                                <p className="text-xs">{new Date(comment.createdAt).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </>
            )}

        </main>
        <footer className="mt-16 text-center">
             <div className="grid grid-cols-2 gap-16">
                <div>
                    <div className="border-t w-1/2 mx-auto pt-2">Firma Aprobador</div>
                </div>
                 <div>
                    <div className="border-t w-1/2 mx-auto pt-2">Firma Solicitante</div>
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
            <div className="flex-grow overflow-auto border rounded-lg p-4">
               <PrintContent />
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
