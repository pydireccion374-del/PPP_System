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

export const getAreas = async (): Promise<AreaDetails[]> => {
    const areasCollection = collection(db, 'areas');
    const q = query(areasCollection, orderBy('name'));
    const snapshot = await getDocs(q);
<<<<<<< HEAD
    const areas = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as AreaDetails));
    // Deduplicate by name to avoid duplicate key React warnings
    const seen = new Set<string>();
    return areas.filter(area => {
        if (seen.has(area.name)) return false;
        seen.add(area.name);
        return true;
    });
=======
    const areasRaw = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as AreaDetails));
    
    // De-duplicate by name to prevent duplicate keys in UI components
    const uniqueAreasMap = new Map<string, AreaDetails>();
    areasRaw.forEach(area => {
        if (!uniqueAreasMap.has(area.name)) {
            uniqueAreasMap.set(area.name, area);
        }
    });
    
    return Array.from(uniqueAreasMap.values());
>>>>>>> 4adcc859f5f5aab4b6c9353dc0c190d0d4b7e77a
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
    const projectsCollection = collection(db, 'projects');
    const subProductsCollection = collection(db, 'subproducts');
    
    const projectsQuery = query(projectsCollection, orderBy('name'));
    const projectsSnapshot = await getDocs(projectsQuery);
    const projects = projectsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Project));

    const subProductsSnapshot = await getDocs(subProductsCollection);
    const allSubProducts = subProductsSnapshot.docs.map(doc => ({...doc.data(), id: doc.id } as SubProduct));

    return projects.map(project => ({
        ...project,
        subProducts: allSubProducts.filter(sp => sp.projectId === project.id)
    }));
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
    
    // Sort all requests by creation date descending
    allRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return allRequests;
};


export const getRequestById = async (id: string): Promise<BudgetRequest | null> => {
    // Try fetching from the standard requests collection first
    let docRef = doc(db, 'requests', id);
    let docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: docSnap.id, ...convertedData } as BudgetRequest;
    }
    
    // If not found, try the off-schedule requests collection
    docRef = doc(db, 'offScheduleRequests', id);
    docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: docSnap.id, ...convertedData } as BudgetRequest;
    }

    return null; // Not found in either collection
};


export const getProjectsByArea = (area: Area, allProjects: Project[]) => {
  return allProjects.filter(p => p.area === area);
}

export const addRequest = async (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>, requester: User): Promise<BudgetRequest> => {
    const targetCollection = request.offSchedule ? offScheduleRequestsCollection : requestsCollection;
    
    // Generate new sequential ID
    const acronym = areaAcronyms[request.area] || 'DPD';
    const areaQuery = query(targetCollection, where("area", "==", request.area));
    const areaSnapshot = await getCountFromServer(areaQuery);
    const newCount = areaSnapshot.data().count + 1;
    const newId = `${acronym}-${String(newCount).padStart(3, '0')}`;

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
    const data = docSnap.data();
    const convertedData = convertFirestoreTimestamps(data);
    return { ...convertedData } as BudgetRequest;
};


export const editRequest = async (id: string, requestData: EditRequestData, currentUser: User): Promise<BudgetRequest | null> => {
    const isOffSchedule = requestData.offSchedule ?? false;
    const targetCollectionName = isOffSchedule ? 'offScheduleRequests' : 'requests';
    const requestRef = doc(db, targetCollectionName, id);

    const originalRequestSnap = await getDoc(requestRef);
    
    if (!originalRequestSnap.exists()) {
        console.error(`No request found with ID: ${id} in collection ${targetCollectionName}`);
        return null;
    }
    
    const originalRequest = convertFirestoreTimestamps(originalRequestSnap.data()) as BudgetRequest;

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

    const currentComments = originalRequest.comments || [];

    const updatedData = { ...requestData, status: newStatus, comments: [...currentComments, newComment] };

    await updateDoc(requestRef, updatedData as any);

    return await getRequestById(id);
}


export const updateRequestStatus = async (id: string, status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión', comment: string, currentUser: User, approvedAmount?: number) => {
    // We need to check both collections
    const request = await getRequestById(id);
    if (!request) {
        console.error(`No request found with ID: ${id}`);
        return null;
    }
    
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
};

export const deleteRequest = async (id: string): Promise<boolean> => {
    const request = await getRequestById(id);
    if (!request) {
        console.error(`Cannot delete: No request found with ID: ${id}`);
        return false;
    }

    const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
    const requestRef = doc(db, targetCollectionName, id);
    
    try {
      await deleteDoc(requestRef);
      return true;
    } catch (error) {
      console.error("Error deleting request:", error);
      return false;
    }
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
    const projectRef = doc(db, 'projects', id);
    await updateDoc(projectRef, data);
};

export const createProjectInDb = async (data: Partial<Omit<Project, 'id' | 'subProducts'>>): Promise<string | null> => {
    try {
        const projectsCollection = collection(db, 'projects');
        const dataToSave = {
            ...data,
            assignedAmount: data.assignedAmount ?? 0,
        };
        console.log("Saving project to DB with data:", dataToSave);
        const docRef = await addDoc(projectsCollection, dataToSave);
        return docRef.id;
    } catch (error) {
        console.error("Error in createProjectInDb:", error);
        return null;
    }
};

export const createSubProduct = async (data: Partial<Omit<SubProduct, 'id'>>) => {
    const subProductsCollection = collection(db, 'subproducts');
    await addDoc(subProductsCollection, data);
};

export const updateSubProduct = async (id: string, data: Partial<Omit<SubProduct, 'id' | 'projectId'>>) => {
    const subProductRef = doc(db, 'subproducts', id);
    await updateDoc(subProductRef, data);
};

export const deleteSubProduct = async (id: string) => {
    const subProductRef = doc(db, 'subproducts', id);
    await deleteDoc(subProductRef);
};

const poaMonitoringCollection = collection(db, 'poa-monitoring');

export async function getPoaMonitoringData(year: number): Promise<PoaMonitoringData[]> {
    const q = query(poaMonitoringCollection, where("year", "==", year));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PoaMonitoringData));
}

export async function updatePoaMonitoringData({ projectId, subProductId, year, quarters }: Omit<PoaMonitoringData, 'id'>) {
    const docId = `${projectId}-${subProductId}-${year}`;
    const docRef = doc(poaMonitoringCollection, docId);
    await setDoc(docRef, { projectId, subProductId, year, quarters }, { merge: true });
}
