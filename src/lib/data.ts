import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp, where } from 'firebase/firestore';
import { db } from './firebase';
import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, Comment, EditRequestData } from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';
import { projects } from '@/lib/projects-data';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';


// This function now resolves with the current Firebase Auth user
export const getCurrentUser = (): Promise<User> => {
    return new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            unsubscribe();
            if (firebaseUser && firebaseUser.email) {
                // Try to find the user in our Firestore 'users' collection
                const userDocRef = doc(db, 'users', firebaseUser.email);
                const userDocSnap = await getDoc(userDocRef);

                if (userDocSnap.exists()) {
                    // User exists in Firestore, return their data
                    resolve(userDocSnap.data() as User);
                } else {
                    // If not a known user in Firestore, create a default temporary user profile
                    // This user won't be saved back to Firestore automatically
                    resolve({
                        name: firebaseUser.displayName || firebaseUser.email,
                        avatarUrl: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.email.charAt(0)}&background=random`,
                        email: firebaseUser.email,
                        role: 'user',
                    });
                }
            } else {
                // No user is signed in, resolve with a default guest user for logged-out views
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

export const getAreas = async (): Promise<AreaDetails[]> => {
    const areasCollection = collection(db, 'areas');
    const q = query(areasCollection, orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as AreaDetails);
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


export const getProjectsByArea = (area: Area, allProjects: Project[]) => {
  return allProjects.filter(p => p.area === area);
}

export const addRequest = async (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>): Promise<BudgetRequest> => {
    const currentUser = await getCurrentUser();

    const acronym = areaAcronyms[request.area] || 'DPD';
    const q = query(requestsCollection, where("area", "==", request.area), orderBy('createdAt', 'desc'));
    const areaRequestsSnapshot = await getDocs(q);
    
    let newNumericId = 1;
    const existingIds = areaRequestsSnapshot.docs.map(d => d.data().id as string);
    if (existingIds.length > 0) {
        const numericIds = existingIds
            .map(id => id.split('-')[1])
            .filter(numStr => !isNaN(parseInt(numStr, 10)))
            .map(numStr => parseInt(numStr, 10));

        if (numericIds.length > 0) {
           newNumericId = Math.max(...numericIds) + 1;
        } else {
           newNumericId = areaRequestsSnapshot.size + 1;
        }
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

    // Update the document with its own Firestore-generated ID to make it queryable
    await updateDoc(docRef, { firestoreId: docRef.id });

    const docSnap = await getDoc(docRef);
    const data = docSnap.data();
    const convertedData = convertFirestoreTimestamps(data);
    return { ...convertedData, id: newId, firestoreId: docRef.id } as BudgetRequest;
};


export const editRequest = async (id: string, requestData: EditRequestData): Promise<BudgetRequest | null> => {
    const q = query(requestsCollection, where("id", "==", id));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
        console.error(`No request found with custom ID: ${id}`);
        return null;
    }
    
    const requestRef = querySnapshot.docs[0].ref;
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
    const q = query(requestsCollection, where("id", "==", id));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error(`No request found with custom ID: ${id}`);
        return null;
    }

    const requestRef = querySnapshot.docs[0].ref;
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
    const q = query(requestsCollection, where("id", "==", id));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error(`No request found with custom ID: ${id}`);
        return false;
    }
    const requestRef = querySnapshot.docs[0].ref;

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
