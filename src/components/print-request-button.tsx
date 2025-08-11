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
    const printContent = document.getElementById('print-content');
    const originalContents = document.body.innerHTML;
    
    if (printContent) {
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload();
    }
  };


  return (
    <>
      <div id="print-content" className="hidden">
        <div className="print-container">
            <header className="flex justify-between items-center mb-8">
                <Logo />
                <div className="text-right">
                    <h1 className="font-bold text-2xl">Solicitud de Presupuesto</h1>
                    <p className="text-muted-foreground">{request.id}</p>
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

                <Separator className="my-8" />

                <div className="grid grid-cols-2 gap-8 mb-8">
                     <div>
                        <h2 className="font-semibold mb-2">Monto Solicitado</h2>
                        <p className="font-bold text-xl">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(request.amount)}</p>
                    </div>
                    {request.assignedAmount != null && (
                         <div className="text-right">
                            <h2 className="font-semibold mb-2">Monto Asignado</h2>
                            <p className="font-bold text-xl">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(request.assignedAmount)}</p>
                        </div>
                    )}
                </div>

                 <div>
                    <h2 className="font-semibold mb-2">Justificación</h2>
                    <p>{request.justification}</p>
                </div>

                 <Separator className="my-8" />

                <div>
                    <h2 className="font-semibold mb-4">Rubros Solicitados</h2>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Rubro</TableHead>
                                <TableHead className="text-center">Cantidad</TableHead>
                                <TableHead className="text-right">Total (USD)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {request.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                    <TableCell className="text-right">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.total)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {request.comments.length > 0 && (
                     <>
                        <Separator className="my-8" />
                        <div>
                            <h2 className="font-semibold mb-4">Comentarios</h2>
                            {request.comments.map((comment, index) => (
                                <div key={index} className="mb-4">
                                    <p className="font-semibold">{comment.user.name}</p>
                                    <p className="text-sm">{comment.text}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </main>
            <footer className="mt-16 text-center">
                 <div className="grid grid-cols-2 gap-16">
                    <div>
                        <div className="border-t border-black w-1/2 mx-auto pt-2">Firma Aprobador</div>
                    </div>
                     <div>
                        <div className="border-t border-black w-1/2 mx-auto pt-2">Firma Solicitante</div>
                    </div>
                 </div>
            </footer>
        </div>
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
                {/* Re-rendering content for preview */}
                 <div className="print-container">
            <header className="flex justify-between items-center mb-8">
                <Logo />
                <div className="text-right">
                    <h1 className="font-bold text-2xl">Solicitud de Presupuesto</h1>
                    <p className="text-muted-foreground">{request.id}</p>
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

                <Separator className="my-8" />

                <div className="grid grid-cols-2 gap-8 mb-8">
                     <div>
                        <h2 className="font-semibold mb-2">Monto Solicitado</h2>
                        <p className="font-bold text-xl">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(request.amount)}</p>
                    </div>
                    {request.assignedAmount != null && (
                         <div className="text-right">
                            <h2 className="font-semibold mb-2">Monto Asignado</h2>
                            <p className="font-bold text-xl">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(request.assignedAmount)}</p>
                        </div>
                    )}
                </div>

                 <div>
                    <h2 className="font-semibold mb-2">Justificación</h2>
                    <p>{request.justification}</p>
                </div>

                 <Separator className="my-8" />

                <div>
                    <h2 className="font-semibold mb-4">Rubros Solicitados</h2>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Rubro</TableHead>
                                <TableHead className="text-center">Cantidad</TableHead>
                                <TableHead className="text-right">Total (USD)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {request.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                    <TableCell className="text-right">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.total)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {request.comments.length > 0 && (
                     <>
                        <Separator className="my-8" />
                        <div>
                            <h2 className="font-semibold mb-4">Comentarios</h2>
                            {request.comments.map((comment, index) => (
                                <div key={index} className="mb-4">
                                    <p className="font-semibold">{comment.user.name}</p>
                                    <p className="text-sm">{comment.text}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </main>
            <footer className="mt-16 text-center">
                 <div className="grid grid-cols-2 gap-16">
                    <div>
                        <div className="border-t border-black w-1/2 mx-auto pt-2">Firma Aprobador</div>
                    </div>
                     <div>
                        <div className="border-t border-black w-1/2 mx-auto pt-2">Firma Solicitante</div>
                    </div>
                 </div>
            </footer>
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
