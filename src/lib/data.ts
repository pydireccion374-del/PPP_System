import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp, where } from 'firebase/firestore';
import { db } from './firebase';
import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, Project, Comment, EditRequestData } from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';
import { projects } from '@/lib/projects-data';
import { users } from '@/lib/requests-data';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';


// This function now resolves with the current Firebase Auth user
export const getCurrentUser = (): Promise<User> => {
    return new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            unsubscribe();
            if (firebaseUser) {
                // Check if the user is in our predefined list
                const knownUser = Object.values(users).find(u => u.email === firebaseUser.email);
                if (knownUser) {
                    resolve(knownUser);
                } else {
                    // If not a known user, create a default user profile
                    resolve({
                        name: firebaseUser.displayName || firebaseUser.email || 'Usuario Anónimo',
                        avatarUrl: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.email?.charAt(0)}&background=random`,
                        email: firebaseUser.email || 'unknown@example.com',
                        role: 'user',
                    });
                }
            } else {
                // No user is signed in, resolve with a default guest user or reject
                 resolve({
                    name: 'Guest',
                    avatarUrl: `https://ui-avatars.com/api/?name=G&background=random`,
                    email: 'guest@example.com',
                    role: 'user',
                });
            }
        }, reject);
    });
};


export const areas: Area[] = [
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)',
    'Comisión Nacional Dominicana para la UNESCO',
    'Dirección Administrativa',
    'Dirección de Comunicaciones',
    'Dirección de Cultura Dominicana en el Exterior',
    'Dirección de Planificación y Desarrollo',
    'Dirección de Recursos Humanos',
    'Dirección de Revisión y Fiscalización',
    'Dirección de Tecnología de la Información y Comunicaciones',
    'Dirección Jurídica',
    'Gobernación Plaza de la Cultura',
    'Oficina de Acceso a la Información',
    'Viceministerio de Creatividad y Formación Artística',
    'Viceministerio de Desarrollo e Investigación Cultural',
    'Viceministerio de Identidad Cultural y Ciudadanía',
    'Viceministerio de Industrias Culturales',
    'Viceministerio de Patrimonio Cultural',
    'Viceministerio para la Descentralización y Coordinación Territorial',
]

const areaAcronyms: Record<Area, string> = {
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
};

export const areaDetails: Record<Area, AreaDetails> = {
    'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': { manager: users.alice, budget: 100000 },
    'Comisión Nacional Dominicana para la UNESCO': { manager: users.bob, budget: 120000 },
    'Dirección Administrativa': { manager: users.charlie, budget: 200000 },
    'Dirección de Comunicaciones': { manager: users.diana, budget: 150000 },
    'Dirección de Cultura Dominicana en el Exterior': { manager: users.eve, budget: 180000 },
    'Dirección de Planificación y Desarrollo': { manager: users.frank, budget: 250000 },
    'Dirección de Recursos Humanos': { manager: users.alice, budget: 90000 },
    'Dirección de Revisión y Fiscalización': { manager: users.bob, budget: 110000 },
    'Dirección de Tecnología de la Información y Comunicaciones': { manager: users.charlie, budget: 300000 },
    'Dirección Jurídica': { manager: users.diana, budget: 80000 },
    'Gobernación Plaza de la Cultura': { manager: users.eve, budget: 130000 },
    'Oficina de Acceso a la Información': { manager: users.frank, budget: 70000 },
    'Viceministerio de Creatividad y Formación Artística': { manager: users.alice, budget: 220000 },
    'Viceministerio de Desarrollo e Investigación Cultural': { manager: users.bob, budget: 190000 },
    'Viceministerio de Identidad Cultural y Ciudadanía': { manager: users.charlie, budget: 160000 },
    'Viceministerio de Industrias Culturales': { manager: users.diana, budget: 140000 },
    'Viceministerio de Patrimonio Cultural': { manager: users.eve, budget: 280000 },
    'Viceministerio para la Descentralización y Coordinación Territorial': { manager: users.frank, budget: 170000 },
};

export { accountingAccounts, projects };

const requestsCollection = collection(db, 'requests');

const convertFirestoreTimestamps = (data: any) => {
    for (const key in data) {
        if (data[key] && typeof data[key].toDate === 'function') {
            data[key] = data[key].toDate().toISOString();
        }
        if (key === 'comments' && Array.isArray(data[key])) {
            data[key] = data[key].map(convertFirestoreTimestamps);
        }
    }
    return data;
}

export const getRequests = async (): Promise<BudgetRequest[]> => {
    const q = query(requestsCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: doc.id, ...convertedData } as BudgetRequest;
    });
};

export const getRequestById = async (id: string): Promise<BudgetRequest | null> => {
    const docRef = doc(db, 'requests', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: docSnap.id, ...convertedData } as BudgetRequest;
    }
    return null;
};


export const getProjectsByArea = (area: Area) => {
  return projects.filter(p => p.area === area);
}

export const addRequest = async (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>): Promise<BudgetRequest> => {
    const currentUser = await getCurrentUser();

    const acronym = areaAcronyms[request.area] || 'DPD';
    const q = query(requestsCollection, where("area", "==", request.area), orderBy('createdAt', 'desc'));
    const areaRequestsSnapshot = await getDocs(q);
    const latestRequest = areaRequestsSnapshot.docs[0]?.data() as BudgetRequest | undefined;
    
    let newNumericId = 1;
    if (latestRequest && latestRequest.id.includes('-')) {
        const lastIdNumber = parseInt(latestRequest.id.split('-')[1], 10);
        if (!isNaN(lastIdNumber)) {
            newNumericId = lastIdNumber + 1;
        }
    } else if (areaRequestsSnapshot.size > 0) {
        newNumericId = areaRequestsSnapshot.size + 1;
    }

    const newId = `${acronym}-${String(newNumericId).padStart(3, '0')}`;

    const newRequestData = {
        ...request,
        id: newId,
        createdAt: serverTimestamp(),
        status: 'Pending',
        comments: [],
        requester: currentUser,
    };
    
    const docRef = await addDoc(requestsCollection, newRequestData);

    const docSnap = await getDoc(docRef);
    const data = docSnap.data();
    const convertedData = convertFirestoreTimestamps(data);
    return { id: docSnap.id, ...convertedData } as BudgetRequest;
};


export const editRequest = async (id: string, requestData: EditRequestData): Promise<BudgetRequest | null> => {
    const requestRef = doc(db, 'requests', id);
    const originalRequestSnap = await getDoc(requestRef);
    if (!originalRequestSnap.exists()) return null;

    const originalRequest = convertFirestoreTimestamps(originalRequestSnap.data()) as BudgetRequest;
    const currentUser = await getCurrentUser();

    const canEdit = (originalRequest.status === 'Modificación' && originalRequest.requester.email === currentUser.email) || currentUser.role === 'admin';
    if (!canEdit) {
      console.error("User does not have permission to edit this request.");
      return null;
    }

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

    const updatedData: Omit<EditRequestData, 'status'> & { status: string; comments: Comment[] } = {
        ...requestData,
        status: newStatus,
        comments: [...currentComments, newComment],
    };

    await updateDoc(requestRef, updatedData as any);

    return await getRequestById(id);
}


export const updateRequestStatus = async (id: string, status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión', comment: string, approvedAmount?: number) => {
    const requestRef = doc(db, 'requests', id);
    const originalRequestSnap = await getDoc(requestRef);
    if (!originalRequestSnap.exists()) return null;

    const currentUser = await getCurrentUser();
    const originalRequest = convertFirestoreTimestamps(originalRequestSnap.data()) as BudgetRequest;
    
    const updateData: any = {
        status: status,
        comments: [...(originalRequest.comments || []), {
            user: currentUser,
            text: comment,
            createdAt: new Date().toISOString()
        }]
    };

    if (status === 'Approved') {
        updateData.approvedAmount = approvedAmount ?? originalRequest.amount;
    } else if (status !== 'Archived') {
        updateData.approvedAmount = null; 
    }
    
    await updateDoc(requestRef, updateData);
    return await getRequestById(id);
};

export const deleteRequest = async (id: string): Promise<boolean> => {
    const requestRef = doc(db, 'requests', id);
    try {
      await deleteDoc(requestRef);
      return true;
    } catch (error) {
      console.error("Error deleting request:", error);
      return false;
    }
}

export const getMonthlyHistoricalData = async (): Promise<HistoricalData[]> => {
    const requests = await getRequests();
    const monthlyData: { [key: string]: { requested: number; approved: number } } = {};
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    requests.forEach(req => {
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

    const sortedMonths = Object.keys(monthlyData).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
    });

    return sortedMonths.map(monthYear => ({
        month: monthYear.split(' ')[0],
        requested: monthlyData[monthYear].requested,
        approved: monthlyData[monthYear].approved,
    }));
};
