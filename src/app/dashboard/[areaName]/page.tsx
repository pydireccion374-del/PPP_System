
'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { getRequests, getMonthlyHistoricalData, getCurrentUser, getAreas } from '@/lib/data';
import type { BudgetRequest, HistoricalData, User, AreaDetails } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoricalChart } from '@/components/historical-chart';
import { StatusDistributionChart } from '@/components/status-distribution-chart';
import { RequestList } from '@/components/request-list';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, FileSearch, Files, Hourglass, PlusCircle, Wrench, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AreaDashboardPage() {
    const params = useParams();
    const areaName = decodeURIComponent(params.areaName as string);

    const [requests, setRequests] = useState<BudgetRequest[]>([]);
    const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
    const [statusDistributionData, setStatusDistributionData] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>({});
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [areaDetails, setAreaDetails] = useState<AreaDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            try {
                const [allRequests, user, allAreas] = await Promise.all([
                    getRequests(),
                    getCurrentUser(),
                    getAreas()
                ]);
                
                const currentArea = allAreas.find(a => a.name === areaName);
                if (!currentArea) {
                    setIsLoading(false);
                    notFound();
                    return;
                }
                setAreaDetails(currentArea);

                const areaRequests = allRequests.filter(r => r.area === areaName && r.status !== 'Archived');
                setRequests(areaRequests);
                setCurrentUser(user);

                const monthlyData = await getMonthlyHistoricalData(areaName);
                setHistoricalData(monthlyData);
                
                const totalAmountApproved = areaRequests
                    .filter(r => r.status === 'Approved')
                    .reduce((sum, r) => sum + (r.approvedAmount ?? r.amount), 0);
                
                const totalAmountPending = areaRequests
                    .filter(r => r.status === 'Pending')
                    .reduce((sum, r) => sum + r.amount, 0);
                    
                const totalAmountInReview = areaRequests
                    .filter(r => r.status === 'En revisión')
                    .reduce((sum, r) => sum + r.amount, 0);

                const totalAmountRejected = areaRequests
                    .filter(r => r.status === 'Rejected')
                    .reduce((sum, r) => sum + r.amount, 0);
                    
                const totalAmountModification = areaRequests
                    .filter(r => r.status === 'Modificación')
                    .reduce((sum, r) => sum + r.amount, 0);

                const distributionData = [
                    { name: 'Aprobadas', value: totalAmountApproved, fill: 'hsl(var(--color-approved))' },
                    { name: 'Pendientes', value: totalAmountPending, fill: 'hsl(var(--color-pending))' },
                    { name: 'En revisión', value: totalAmountInReview, fill: 'hsl(var(--color-in-review))' },
                    { name: 'Rechazadas', value: totalAmountRejected, fill: 'hsl(var(--color-rejected))' },
                    { name: 'Modificación', value: totalAmountModification, fill: 'hsl(var(--color-modification))' },
                ].filter(item => item.value > 0);
                setStatusDistributionData(distributionData);

                setSummary({
                    totalRequests: areaRequests.length,
                    approvedRequestsCount: areaRequests.filter(r => r.status === 'Approved').length,
                    pendingRequestsCount: areaRequests.filter(r => r.status === 'Pending').length,
                    rejectedRequestsCount: areaRequests.filter(r => r.status === 'Rejected').length,
                    inReviewRequestsCount: areaRequests.filter(r => r.status === 'En revisión').length,
                    modificationRequestsCount: areaRequests.filter(r => r.status === 'Modificación').length,
                });
            } catch (error) {
                console.error("Failed to fetch area data:", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [areaName]);

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
                </div>
                <Skeleton className="h-96 w-full" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-80 w-full" />
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                <h1 className="text-2xl font-bold tracking-tight">{areaName}</h1>
                <p className="text-muted-foreground">
                    Vea, gestione y dé seguimiento a las solicitudes de presupuesto de esta área.
                </p>
                </div>
                <div className="flex gap-2">
                    <Button asChild variant="outline">
                        <Link href="/requests">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver al Dashboard Principal
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={`/requests/new?area=${encodeURIComponent(areaName)}`}>
                            <PlusCircle />
                            Nueva Solicitud
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Solicitudes</CardTitle>
                        <Files className="h-6 w-6 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">{summary.totalRequests}</div>
                    </CardContent>
                </Card>
                <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
                        <CheckCircle className="h-6 w-6 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{summary.approvedRequestsCount}</div>
                    </CardContent>
                </Card>
                 <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
                        <FileSearch className="h-6 w-6 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-500">{summary.inReviewRequestsCount}</div>
                    </CardContent>
                </Card>
                <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                        <Hourglass className="h-6 w-6 text-gray-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-500">{summary.pendingRequestsCount}</div>
                    </CardContent>
                </Card>
                 <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Modificación</CardTitle>
                        <Wrench className="h-6 w-6 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{summary.modificationRequestsCount}</div>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Solicitudes del Área</CardTitle>
                    <CardDescription>Filtre y ordene todas las solicitudes enviadas para el área de {areaName}.</CardDescription>
                </CardHeader>
                <CardContent>
                    <RequestList requests={requests} currentUser={currentUser} disableAreaFilter={true} />
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Distribución de Presupuesto por Estado</CardTitle>
                        <CardDescription>Comparación de los montos totales por estado de solicitud para esta área.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <StatusDistributionChart data={statusDistributionData} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Datos Históricos del Área (Mensual)</CardTitle>
                        <CardDescription>Montos solicitados vs. aprobados en los últimos meses para esta área.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <HistoricalChart data={historicalData} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
