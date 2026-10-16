import { collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp, where, getCountFromServer, Timestamp, addDoc } from 'firebase/firestore';
// This file is saved in UTF-8 to ensure proper rendering of Spanish characters.
import { db } from './firebase';
import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, Comment, EditRequestData, Project, SubProduct, PoaMonitoringData } from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';
import { users as allUsersData } from '@/lib/user-data';

// This function now resolves with the current Firebase Auth user or null
export const getCurrentUser = async (): Promise<User> => {
    // Since login is removed, we return a default admin user.
    // This ensures that all components and actions that require a user will work.
    const adminUser: User = {
        name: 'Eurys Paredes',
        avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff',
        email: 'eurys.paredes@cultura.gob.do',
        role: 'admin'
    };
    return Promise.resolve(adminUser);
};

import { areas as seedAreasData } from '../../scripts/seed-data';
import { projectMetadata as seedProjectData } from '../../scripts/seed-projects';

const fallbackAreas: AreaDetails[] = seedAreasData.map((a, i) => ({
  id: `area-${i + 1}`,
  ...a
}));

const fallbackProjects: Project[] = [
  ...seedProjectData.map((p, i) => ({
    id: `PROJ-${String(i + 1).padStart(3, '0')}`,
    ...p,
    year: p.year || 2025,
    subProducts: []
  })),
  ...seedProjectData.map((p, i) => ({
    id: `PROJ-2026-${String(i + 1).padStart(3, '0')}`,
    ...p,
    year: 2026,
    subProducts: []
  }))
];

let fallbackRequests: BudgetRequest[] = [
  {
    id: 'DPD-001',
    area: 'Dirección de Planificación y Desarrollo',
    proyecto: 'Celebración de la Semana de Calidad',
    amount: 150000,
    approvedAmount: 150000,
    status: 'Approved',
    justification: 'Adquisición de materiales y suministros para la semana de la calidad institucional.',
    currency: 'DOP',
    createdAt: new Date('2026-02-15T10:00:00Z').toISOString(),
    startDate: '2026-03-01',
    endDate: '2026-03-05',
    offSchedule: false,
    requester: {
      name: 'Frank Martinez',
      email: 'frank@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Frank+Martinez'
    },
    items: [
      { accountId: '2.2.8.2.01', name: 'Comisiones y gastos bancarios', detail: 'Materiales informativos y suministros', quantity: 1, unitPrice: 150000, total: 150000 }
    ],
    comments: [
      { user: { name: 'Eurys Paredes', email: 'eurys.paredes@cultura.gob.do', role: 'admin' }, text: 'Aprobado conforme a programación presupuestaria.', createdAt: new Date('2026-02-16T11:00:00Z').toISOString() }
    ]
  },
  {
    id: 'VICC-001',
    area: 'Viceministerio de Identidad Cultural y Ciudadanía',
    proyecto: 'Desfile Nacional de Carnaval',
    amount: 5000000,
    status: 'Pending',
    justification: 'Gastos de montaje, tarimas, sonido y logística para el Desfile Nacional de Carnaval.',
    currency: 'DOP',
    createdAt: new Date('2026-01-20T14:30:00Z').toISOString(),
    startDate: '2026-02-25',
    endDate: '2026-03-02',
    offSchedule: false,
    requester: {
      name: 'Olivia Santos',
      email: 'olivia@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Olivia+Santos'
    },
    items: [
      { accountId: '2.2.8.7.06', name: 'Otros servicios técnicos y profesionales', detail: 'Servicios de sonido, tarima y animación', quantity: 1, unitPrice: 5000000, total: 5000000 }
    ],
    comments: []
  },
  {
    id: 'VPC-001',
    area: 'Viceministerio de Patrimonio Cultural',
    proyecto: 'Actualización del portal virtual del patrimonio cultural dominicano, declarado y declarable',
    amount: 200000,
    status: 'En revisión',
    justification: 'Desarrollo de módulos interactivos para el catálogo digital del patrimonio nacional.',
    currency: 'DOP',
    createdAt: new Date('2026-03-01T09:00:00Z').toISOString(),
    startDate: '2026-03-15',
    endDate: '2026-05-30',
    offSchedule: false,
    requester: {
      name: 'Jack Berman',
      email: 'jack.b@cultura.gob.do',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Jack+Berman'
    },
    items: [
      { accountId: '2.2.8.7.06', name: 'Servicios de desarrollo de software', detail: 'Actualización y mantenimiento del portal', quantity: 1, unitPrice: 200000, total: 200000 }
    ],
    comments: [
      { user: { name: 'Eurys Paredes', email: 'eurys.paredes@cultura.gob.do', role: 'admin' }, text: 'La solicitud está siendo revisada por un administrador.', createdAt: new Date('2026-03-02T10:00:00Z').toISOString() }
    ]
  },
  {
    id: 'DA-001',
    area: 'Dirección Administrativa',
    proyecto: 'Accesibilidad Física de la Sede Central',
    amount: 850000,
    approvedAmount: 850000,
    status: 'Approved',
    justification: 'Instalación de rampas y adecuación de accesos para personas con discapacidad en la sede central.',
    currency: 'DOP',
    createdAt: new Date('2026-01-15T08:00:00Z').toISOString(),
    startDate: '2026-02-01',
    endDate: '2026-04-30',
    offSchedule: false,
    requester: {
      name: 'Charlie Peña',
      email: 'charlie@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Charlie+Pena'
    },
    items: [
      { accountId: '2.2.7.1.01', name: 'Mantenimiento y reparaciones menores', detail: 'Obras de accesibilidad', quantity: 1, unitPrice: 850000, total: 850000 }
    ],
    comments: []
  },
  {
    id: 'VIND-001',
    area: 'Viceministerio de Industrias Culturales',
    proyecto: 'Celebración del Día Nacional del Larimar',
    amount: 350000,
    status: 'Modificación',
    justification: 'Exposición artesanal y talleres conmemorativos del Día Nacional del Larimar.',
    currency: 'DOP',
    createdAt: new Date('2026-02-10T12:00:00Z').toISOString(),
    startDate: '2026-03-20',
    endDate: '2026-03-22',
    offSchedule: false,
    requester: {
      name: 'Paola Carter',
      email: 'paola.carter@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Paola+Carter'
    },
    items: [
      { accountId: '2.2.8.7.06', name: 'Organización de ferias y eventos', detail: 'Montaje de stands artesanales', quantity: 1, unitPrice: 350000, total: 350000 }
    ],
    comments: [
      { user: { name: 'Eurys Paredes', email: 'eurys.paredes@cultura.gob.do', role: 'admin' }, text: 'Favor detallar el desglose de costos por stand y expositor.', createdAt: new Date('2026-02-12T15:00:00Z').toISOString() }
    ]
  }
];

const fallbackMonitoringMap = new Map<string, PoaMonitoringData>();

// Helper for Firestore operations with graceful in-memory fallback
const hasFirestoreConfig = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

export const getAreas = async (): Promise<AreaDetails[]> => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const areasCollection = collection(db, 'areas');
            const q = query(areasCollection, orderBy('name'));
            const snapshot = await getDocs(q);
            const areasRaw = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as AreaDetails));
            
            if (areasRaw.length > 0) {
                const uniqueAreasMap = new Map<string, AreaDetails>();
                areasRaw.forEach(area => {
                    if (!uniqueAreasMap.has(area.name)) {
                        uniqueAreasMap.set(area.name, area);
                    }
                });
                return Array.from(uniqueAreasMap.values());
            }
        } catch (err) {
            console.warn("Using fallback areas data:", (err as Error)?.message);
        }
    }
    return fallbackAreas;
};


export const areaAcronyms: Record<Area, string> = {
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': 'CIGCN',
    'Comisión Nacional Dominicana para la UNESCO': 'CNDU',
    'Dirección Administrativa': 'DA',
    'Dirección de Comunicaciones': 'DCOM',
    'Dirección de Cultura Dominicana en el Exterior': 'DCDE',
    'Dirección de Planificación y Desarrollo': 'DPD',
    'Dirección de Recursos Humanos': 'DRH',
    'Dirección de Revisión y Fiscalización': 'DRF',
    'Dirección de Tecnología de la Información y Comunicaciones': 'DTIC',
    'Dirección Jurídica': 'DJ',
    'Gobernación Plaza de la Cultura': 'GPC',
    'Oficina de Acceso a la Información': 'OAI',
    'Viceministerio de Creatividad y Formación Artística': 'VCFA',
    'Viceministerio de Desarrollo e Investigación Cultural': 'VDIC',
    'Viceministerio de Identidad Cultural y Ciudadanía': 'VICC',
    'Viceministerio de Industrias Culturales': 'VIND',
    'Viceministerio de Patrimonio Cultural': 'VPC',
    'Viceministerio para la Descentralización y Coordinación Territorial': 'VDCT',
    'Dirección Financiera': 'DF',
    'Dirección de Relaciones Internacionales': 'DRI',
};


export { accountingAccounts };

export const getProjects = async (): Promise<Project[]> => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const projectsCollection = collection(db, 'projects');
            const subProductsCollection = collection(db, 'subproducts');
            
            const projectsQuery = query(projectsCollection, orderBy('name'));
            const projectsSnapshot = await getDocs(projectsQuery);
            const projects = projectsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Project));

            if (projects.length > 0) {
                const subProductsSnapshot = await getDocs(subProductsCollection);
                const allSubProducts = subProductsSnapshot.docs.map(doc => ({...doc.data(), id: doc.id } as SubProduct));

                return projects.map(project => ({
                    ...project,
                    subProducts: allSubProducts.filter(sp => sp.projectId === project.id)
                }));
            }
        } catch (err) {
            console.warn("Using fallback projects data:", (err as Error)?.message);
        }
    }
    return fallbackProjects;
};

const requestsCollection = collection(db, 'requests');
const offScheduleRequestsCollection = collection(db, 'offScheduleRequests');


const convertFirestoreTimestamps = (data: any): any => {
    if (!data) return data;
    const newData: { [key: string]: any } = {};
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            const value = data[key];
            if (value instanceof Timestamp) {
                newData[key] = value.toDate().toISOString();
            } else if (value && typeof value === 'object' && !Array.isArray(value)) {
                newData[key] = convertFirestoreTimestamps(value);
            } else if (Array.isArray(value)) {
                newData[key] = value.map(item => 
                    (item instanceof Timestamp) ? item.toDate().toISOString() : 
                    (item && typeof item === 'object') ? convertFirestoreTimestamps(item) : item
                );
            } else {
                newData[key] = value;
            }
        }
    }
    return newData;
};


export const getRequests = async (): Promise<BudgetRequest[]> => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const standardQuery = query(requestsCollection, orderBy('createdAt', 'desc'));
            const offScheduleQuery = query(offScheduleRequestsCollection, orderBy('createdAt', 'desc'));

            const [standardSnapshot, offScheduleSnapshot] = await Promise.all([
                getDocs(standardQuery),
                getDocs(offScheduleQuery)
            ]);

            const standardRequests = standardSnapshot.docs.map(doc => {
                const data = doc.data();
                const convertedData = convertFirestoreTimestamps(data);
                return { id: doc.id, ...convertedData } as BudgetRequest;
            });

            const offScheduleRequests = offScheduleSnapshot.docs.map(doc => {
                const data = doc.data();
                const convertedData = convertFirestoreTimestamps(data);
                return { id: doc.id, ...convertedData } as BudgetRequest;
            });

            const allRequests = [...standardRequests, ...offScheduleRequests];
            
            if (allRequests.length > 0) {
                // Sort all requests by creation date descending
                allRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                return allRequests;
            }
        } catch (err) {
            console.warn("Using fallback requests data:", (err as Error)?.message);
        }
    }

    return [...fallbackRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};


export const getRequestById = async (id: string): Promise<BudgetRequest | null> => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            let docRef = doc(db, 'requests', id);
            let docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const convertedData = convertFirestoreTimestamps(data);
                return { id: docSnap.id, ...convertedData } as BudgetRequest;
            }
            
            docRef = doc(db, 'offScheduleRequests', id);
            docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const convertedData = convertFirestoreTimestamps(data);
                return { id: docSnap.id, ...convertedData } as BudgetRequest;
            }
        } catch (err) {
            console.warn("Using fallback for getRequestById:", (err as Error)?.message);
        }
    }

    return fallbackRequests.find(r => r.id === id) || null;
};


export const getProjectsByArea = (area: Area, allProjects: Project[]) => {
  return allProjects.filter(p => p.area === area);
}

export const addRequest = async (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>, requester: User): Promise<BudgetRequest> => {
    const acronym = areaAcronyms[request.area] || 'DPD';
    let newCount = fallbackRequests.filter(r => r.area === request.area).length + 1;
    let newId = `${acronym}-${String(newCount).padStart(3, '0')}`;

    if (hasFirestoreConfig && db && db.app) {
        try {
            const targetCollection = request.offSchedule ? offScheduleRequestsCollection : requestsCollection;
            const areaQuery = query(targetCollection, where("area", "==", request.area));
            const areaSnapshot = await getCountFromServer(areaQuery);
            newCount = areaSnapshot.data().count + 1;
            newId = `${acronym}-${String(newCount).padStart(3, '0')}`;

            const newRequestData = {
                ...request,
                id: newId,
                createdAt: new Date(),
                status: 'Pending' as const,
                comments: [],
                requester: requester,
            };
            
            const docRef = doc(targetCollection, newId);
            await setDoc(docRef, newRequestData);

            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                const convertedData = convertFirestoreTimestamps(data);
                const req = { ...convertedData } as BudgetRequest;
                fallbackRequests.unshift(req);
                return req;
            }
        } catch (err) {
            console.warn("Firestore error adding request, persisting in fallback:", (err as Error)?.message);
        }
    }

    const created: BudgetRequest = {
        ...request,
        id: newId,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        comments: [],
        requester: requester,
    };
    fallbackRequests.unshift(created);
    return created;
};


export const editRequest = async (id: string, requestData: EditRequestData, currentUser: User): Promise<BudgetRequest | null> => {
    const isOffSchedule = requestData.offSchedule ?? false;
    const newStatus = requestData.status || 'En revisión';
    let commentText = 'Solicitud modificada y reenviada para aprobación.';
    if (newStatus === 'Archived') {
        commentText = 'Solicitud archivada por el usuario durante la modificación.';
    }

    const newComment: Comment = {
        user: currentUser,
        text: commentText,
        createdAt: new Date().toISOString(),
    };

    if (hasFirestoreConfig && db && db.app) {
        try {
            const targetCollectionName = isOffSchedule ? 'offScheduleRequests' : 'requests';
            const requestRef = doc(db, targetCollectionName, id);

            const originalRequestSnap = await getDoc(requestRef);
            
            if (originalRequestSnap.exists()) {
                const originalRequest = convertFirestoreTimestamps(originalRequestSnap.data()) as BudgetRequest;
                const currentComments = originalRequest.comments || [];
                const updatedData = { ...requestData, status: newStatus, comments: [...currentComments, newComment] };
                await updateDoc(requestRef, updatedData as any);
                const updated = await getRequestById(id);
                if (updated) {
                    const idx = fallbackRequests.findIndex(r => r.id === id);
                    if (idx !== -1) fallbackRequests[idx] = updated;
                    return updated;
                }
            }
        } catch (err) {
            console.warn("Firestore editRequest fallback to in-memory:", (err as Error)?.message);
        }
    }

    const idx = fallbackRequests.findIndex(r => r.id === id);
    if (idx !== -1) {
        const currentComments = fallbackRequests[idx].comments || [];
        fallbackRequests[idx] = {
            ...fallbackRequests[idx],
            ...requestData,
            status: newStatus,
            comments: [...currentComments, newComment]
        } as BudgetRequest;
        return fallbackRequests[idx];
    }
    return null;
}


export const updateRequestStatus = async (id: string, status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión', comment: string, currentUser: User, approvedAmount?: number) => {
    const request = await getRequestById(id);
    if (!request) {
        console.error(`No request found with ID: ${id}`);
        return null;
    }
    
    if (hasFirestoreConfig && db && db.app) {
        try {
            const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
            const requestRef = doc(db, targetCollectionName, id);
            
            const updateData: any = {
                status: status,
                comments: [...(request.comments || []), {
                    user: currentUser,
                    text: comment,
                    createdAt: new Date().toISOString()
                }]
            };

            if (status === 'Approved') {
                updateData.approvedAmount = approvedAmount ?? request.amount;
            } else if (status !== 'Archived') {
                updateData.approvedAmount = null; 
            }
            
            await updateDoc(requestRef, updateData);
            return await getRequestById(id);
        } catch (err) {
            console.warn("Firestore updateRequestStatus fallback to in-memory:", (err as Error)?.message);
        }
    }

    const idx = fallbackRequests.findIndex(r => r.id === id);
    if (idx !== -1) {
        fallbackRequests[idx].status = status;
        if (status === 'Approved') {
            fallbackRequests[idx].approvedAmount = approvedAmount ?? request.amount;
        } else if (status !== 'Archived') {
            fallbackRequests[idx].approvedAmount = undefined;
        }
        fallbackRequests[idx].comments = [...(fallbackRequests[idx].comments || []), {
            user: currentUser,
            text: comment,
            createdAt: new Date().toISOString()
        }];
        return fallbackRequests[idx];
    }
    return null;
};

export const deleteRequest = async (id: string): Promise<boolean> => {
    const request = await getRequestById(id);
    if (!request) {
        console.error(`Cannot delete: No request found with ID: ${id}`);
        return false;
    }

    if (hasFirestoreConfig && db && db.app) {
        try {
            const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
            const requestRef = doc(db, targetCollectionName, id);
            await deleteDoc(requestRef);
        } catch (error) {
            console.warn("Error deleting request from Firestore, removing from in-memory:", error);
        }
    }
    fallbackRequests = fallbackRequests.filter(r => r.id !== id);
    return true;
}

export const getMonthlyHistoricalData = async (areaName?: string, year?: number): Promise<HistoricalData[]> => {
    const requests = await getRequests();
    
    let filteredRequests = areaName ? requests.filter(req => req.area === areaName) : requests;
    if (year) {
        filteredRequests = filteredRequests.filter(req => new Date(req.createdAt).getFullYear() === year);
    }

    const monthlyData: { [key: string]: { requested: number; approved: number } } = {};
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    filteredRequests.forEach(req => {
        const date = new Date(req.createdAt);
        const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { requested: 0, approved: 0 };
        }
        
        monthlyData[monthYear].requested += req.amount;
        if (req.status === 'Approved' && req.approvedAmount) {
            monthlyData[monthYear].approved += req.approvedAmount;
        }
    });
    
    const monthOrder = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');
        
        if (yearA !== yearB) {
            return parseInt(yearA) - parseInt(yearB);
        }
        
        return monthOrder.indexOf(monthA) - monthOrder.indexOf(monthB);
    });

    return sortedMonths.map(monthYear => ({
        month: monthYear.split(' ')[0],
        requested: monthlyData[monthYear].requested,
        approved: monthlyData[monthYear].approved,
    }));
};

export const updateProject = async (id: string, data: Partial<Omit<Project, 'id' | 'subProducts'>>) => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const projectRef = doc(db, 'projects', id);
            await updateDoc(projectRef, data);
        } catch (err) {
            console.warn("Firestore updateProject fallback:", (err as Error)?.message);
        }
    }
    const idx = fallbackProjects.findIndex(p => p.id === id);
    if (idx !== -1) {
        fallbackProjects[idx] = { ...fallbackProjects[idx], ...data };
    }
};

export const createProjectInDb = async (data: Partial<Omit<Project, 'id' | 'subProducts'>>): Promise<string | null> => {
    let newId = `PROJ-${Date.now()}`;
    if (hasFirestoreConfig && db && db.app) {
        try {
            const projectsCollection = collection(db, 'projects');
            const dataToSave = {
                ...data,
                assignedAmount: data.assignedAmount ?? 0,
            };
            const docRef = await addDoc(projectsCollection, dataToSave);
            newId = docRef.id;
        } catch (error) {
            console.warn("Firestore createProjectInDb fallback:", (error as Error)?.message);
        }
    }
    const newProj: Project = {
        id: newId,
        name: data.name || '',
        area: data.area as Area,
        assignedAmount: data.assignedAmount ?? 0,
        year: data.year,
        strategicAxis: data.strategicAxis,
        strategicObjective: data.strategicObjective,
        igpProduct: data.igpProduct,
        budgetProgram: data.budgetProgram,
        subProducts: [],
    };
    fallbackProjects.push(newProj);
    return newId;
};

export const createSubProduct = async (data: Partial<Omit<SubProduct, 'id'>>) => {
    const newId = `SP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (hasFirestoreConfig && db && db.app) {
        try {
            const subProductsCollection = collection(db, 'subproducts');
            await addDoc(subProductsCollection, data);
        } catch (err) {
            console.warn("Firestore createSubProduct fallback:", (err as Error)?.message);
        }
    }
    if (data.projectId) {
        const proj = fallbackProjects.find(p => p.id === data.projectId);
        if (proj) {
            proj.subProducts = proj.subProducts || [];
            proj.subProducts.push({ id: newId, ...data } as SubProduct);
        }
    }
};

export const updateSubProduct = async (id: string, data: Partial<Omit<SubProduct, 'id' | 'projectId'>>) => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const subProductRef = doc(db, 'subproducts', id);
            await updateDoc(subProductRef, data);
        } catch (err) {
            console.warn("Firestore updateSubProduct fallback:", (err as Error)?.message);
        }
    }
    for (const proj of fallbackProjects) {
        if (proj.subProducts) {
            const spIdx = proj.subProducts.findIndex(sp => sp.id === id);
            if (spIdx !== -1) {
                proj.subProducts[spIdx] = { ...proj.subProducts[spIdx], ...data };
                break;
            }
        }
    }
};

export const deleteSubProduct = async (id: string) => {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const subProductRef = doc(db, 'subproducts', id);
            await deleteDoc(subProductRef);
        } catch (err) {
            console.warn("Firestore deleteSubProduct fallback:", (err as Error)?.message);
        }
    }
    for (const proj of fallbackProjects) {
        if (proj.subProducts) {
            proj.subProducts = proj.subProducts.filter(sp => sp.id !== id);
        }
    }
};

const poaMonitoringCollection = collection(db, 'poa-monitoring');

export async function getPoaMonitoringData(year: number): Promise<PoaMonitoringData[]> {
    if (hasFirestoreConfig && db && db.app) {
        try {
            const q = query(poaMonitoringCollection, where("year", "==", year));
            const snapshot = await getDocs(q);
            const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PoaMonitoringData));
            if (list.length > 0) return list;
        } catch (err) {
            console.warn("Firestore getPoaMonitoringData fallback:", (err as Error)?.message);
        }
    }
    return Array.from(fallbackMonitoringMap.values()).filter(d => d.year === year);
}

export async function updatePoaMonitoringData({ projectId, subProductId, year, quarters }: Omit<PoaMonitoringData, 'id'>) {
    const docId = `${projectId}-${subProductId}-${year}`;
    if (hasFirestoreConfig && db && db.app) {
        try {
            const docRef = doc(poaMonitoringCollection, docId);
            await setDoc(docRef, { projectId, subProductId, year, quarters }, { merge: true });
        } catch (err) {
            console.warn("Firestore updatePoaMonitoringData fallback:", (err as Error)?.message);
        }
    }
    fallbackMonitoringMap.set(docId, { id: docId, projectId, subProductId, year, quarters });
}
