
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ExercisesPage() {

    // Dummy data for now
    const exercises = [
        { year: 2025, status: 'Abierto', totalBudget: 150000000 },
        { year: 2024, status: 'Cerrado', totalBudget: 145000000 },
        { year: 2023, status: 'Cerrado', totalBudget: 130000000 },
    ];

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Ejercicios Presupuestarios</h1>
                    <p className="text-muted-foreground">
                        Gestione los ejercicios presupuestarios anuales.
                    </p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/projects">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a Proyectos
                    </Link>
                </Button>
            </div>

             <Tabs defaultValue="annual">
                <TabsList>
                    <TabsTrigger value="annual">Ejercicios Anuales</TabsTrigger>
                </TabsList>
                <TabsContent value="annual" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Todos los Ejercicios</CardTitle>
                            <CardDescription>
                               Aquí se listan todos los ejercicios presupuestarios, pasados y presentes.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Año</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Presupuesto Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {exercises.map((exercise) => (
                                        <TableRow key={exercise.year}>
                                            <TableCell className="font-medium">{exercise.year}</TableCell>
                                            <TableCell>{exercise.status}</TableCell>
                                            <TableCell className="text-right">
                                                {new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(exercise.totalBudget)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
