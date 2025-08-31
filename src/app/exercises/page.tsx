
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useMemo, useState } from "react";
import { getProjects } from "@/lib/data";
import type { Project } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface GroupedProjectData {
    igpProduct: string;
    budgetProgram: string;
    area: string;
    projectCount: number;
}

export default function ExercisesPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            const fetchedProjects = await getProjects();
            setProjects(fetchedProjects);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const groupedData = useMemo(() => {
        if (isLoading) return [];
        
        const groups: Record<string, GroupedProjectData> = {};

        projects.forEach(project => {
            const key = `${project.igpProduct || 'N/A'}-${project.budgetProgram || 'N/A'}-${project.area}`;
            if (!groups[key]) {
                groups[key] = {
                    igpProduct: project.igpProduct || 'N/A',
                    budgetProgram: project.budgetProgram || 'N/A',
                    area: project.area,
                    projectCount: 0
                };
            }
            groups[key].projectCount++;
        });

        // Sort the data to group by igpProduct
        return Object.values(groups).sort((a, b) => {
            if (a.igpProduct < b.igpProduct) return -1;
            if (a.igpProduct > b.igpProduct) return 1;
            if (a.budgetProgram < b.budgetProgram) return -1;
            if (a.budgetProgram > b.budgetProgram) return 1;
            return a.area.localeCompare(b.area);
        });

    }, [projects, isLoading]);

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
                    <TabsTrigger value="annual">Resumen por Clasificación</TabsTrigger>
                </TabsList>
                <TabsContent value="annual" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Agrupación de Proyectos</CardTitle>
                            <CardDescription>
                               Resumen de proyectos agrupados por Producto IGP, Programa Presupuestario y Área Responsable.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto IGP</TableHead>
                                        <TableHead>Programa Presupuestario</TableHead>
                                        <TableHead>Área Responsable</TableHead>
                                        <TableHead className="text-center">Cantidad de Proyectos</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                        [...Array(5)].map((_, i) => (
                                            <TableRow key={i}>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                                <TableCell><Skeleton className="h-4 w-[50px] mx-auto" /></TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        groupedData.map((item, index) => {
                                            const showIgpProduct = index === 0 || groupedData[index - 1].igpProduct !== item.igpProduct;
                                            return (
                                                <TableRow key={index}>
                                                    <TableCell className={showIgpProduct ? 'font-semibold' : ''}>
                                                        {showIgpProduct ? item.igpProduct : ''}
                                                    </TableCell>
                                                    <TableCell>{item.budgetProgram}</TableCell>
                                                    <TableCell>{item.area}</TableCell>
                                                    <TableCell className="text-center font-medium">{item.projectCount}</TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                     {!isLoading && groupedData.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                No hay datos para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
