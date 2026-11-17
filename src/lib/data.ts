import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  Timestamp,
  addDoc,
  runTransaction,
  writeBatch,
} from 'firebase/firestore';
// This file is saved in UTF-8 to ensure proper rendering of Spanish characters.
import { db, hasRealFirebaseConfig } from './firebase';
import type {
  BudgetRequest,
  HistoricalData,
  User,
  Area,
  AreaDetails,
  Comment,
  EditRequestData,
  Project,
  SubProduct,
  PoaMonitoringData,
} from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';
import { areas as seedAreasData } from '../../scripts/seed-data';
import { projectMetadata as seedProjectData } from '../../scripts/seed-projects';

const DEFAULT_ADMIN_AVATAR =
  'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff';

// Resolves the active user (Auth intentionally excluded per project configuration)
export const getCurrentUser = async (): Promise<User> => {
  const adminUser: User = {
    name: 'Eurys Paredes',
    avatarUrl: DEFAULT_ADMIN_AVATAR,
    email: 'eurys.paredes@cultura.gob.do',
    role: 'admin',
  };
  return Promise.resolve(adminUser);
};

const initialFallbackAreas: AreaDetails[] = seedAreasData.map((a, i) => ({
  id: `area-${i + 1}`,
  ...a,
}));

const initialFallbackProjects: Project[] = [
  ...seedProjectData.map((p, i) => ({
    id: `PROJ-${String(i + 1).padStart(3, '0')}`,
    ...p,
    year: p.year || 2025,
    subProducts: [],
  })),
  ...seedProjectData.map((p, i) => ({
    id: `PROJ-2026-${String(i + 1).padStart(3, '0')}`,
    ...p,
    year: 2026,
    subProducts: [],
  })),
];

const initialFallbackRequests: BudgetRequest[] = [
  {
    id: 'DPD-001',
    area: 'Dirección de Planificación y Desarrollo',
    proyecto: 'Celebración de la Semana de Calidad',
    amount: 150000,
    approvedAmount: 150000,
    status: 'Approved',
    justification:
      'Adquisición de materiales y suministros para la semana de la calidad institucional.',
    currency: 'DOP',
    createdAt: new Date('2026-02-15T10:00:00Z').toISOString(),
    startDate: '2026-03-01',
    endDate: '2026-03-05',
    offSchedule: false,
    supportingDocumentationUrls: [],
    requester: {
      name: 'Frank Martinez',
      email: 'frank@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Frank+Martinez',
    },
    items: [
      {
        accountId: '2.2.8.2.01',
        name: 'Comisiones y gastos bancarios',
        detail: 'Materiales informativos y suministros',
        quantity: 1,
        unitPrice: 150000,
        total: 150000,
      },
    ],
    comments: [
      {
        user: {
          name: 'Eurys Paredes',
          email: 'eurys.paredes@cultura.gob.do',
          role: 'admin',
          avatarUrl: DEFAULT_ADMIN_AVATAR,
        },
        text: 'Aprobado conforme a programación presupuestaria.',
        createdAt: new Date('2026-02-16T11:00:00Z').toISOString(),
      },
    ],
  },
  {
    id: 'VICC-001',
    area: 'Viceministerio de Identidad Cultural y Ciudadanía',
    proyecto: 'Desfile Nacional de Carnaval',
    amount: 5000000,
    status: 'Pending',
    justification:
      'Gastos de montaje, tarimas, sonido y logística para el Desfile Nacional de Carnaval.',
    currency: 'DOP',
    createdAt: new Date('2026-01-20T14:30:00Z').toISOString(),
    startDate: '2026-02-25',
    endDate: '2026-03-02',
    offSchedule: false,
    supportingDocumentationUrls: [],
    requester: {
      name: 'Olivia Santos',
      email: 'olivia@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Olivia+Santos',
    },
    items: [
      {
        accountId: '2.2.8.7.06',
        name: 'Otros servicios técnicos y profesionales',
        detail: 'Servicios de sonido, tarima y animación',
        quantity: 1,
        unitPrice: 5000000,
        total: 5000000,
      },
    ],
    comments: [],
  },
  {
    id: 'VPC-001',
    area: 'Viceministerio de Patrimonio Cultural',
    proyecto:
      'Actualización del portal virtual del patrimonio cultural dominicano, declarado y declarable',
    amount: 200000,
    status: 'En revisión',
    justification:
      'Desarrollo de módulos interactivos para el catálogo digital del patrimonio nacional.',
    currency: 'DOP',
    createdAt: new Date('2026-03-01T09:00:00Z').toISOString(),
    startDate: '2026-03-15',
    endDate: '2026-05-30',
    offSchedule: false,
    supportingDocumentationUrls: [],
    requester: {
      name: 'Jack Berman',
      email: 'jack.b@cultura.gob.do',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Jack+Berman',
    },
    items: [
      {
        accountId: '2.2.8.7.06',
        name: 'Servicios de desarrollo de software',
        detail: 'Actualización y mantenimiento del portal',
        quantity: 1,
        unitPrice: 200000,
        total: 200000,
      },
    ],
    comments: [
      {
        user: {
          name: 'Eurys Paredes',
          email: 'eurys.paredes@cultura.gob.do',
          role: 'admin',
          avatarUrl: DEFAULT_ADMIN_AVATAR,
        },
        text: 'La solicitud está siendo revisada por un administrador.',
        createdAt: new Date('2026-03-02T10:00:00Z').toISOString(),
      },
    ],
  },
  {
    id: 'DA-001',
    area: 'Dirección Administrativa',
    proyecto: 'Accesibilidad Física de la Sede Central',
    amount: 850000,
    approvedAmount: 850000,
    status: 'Approved',
    justification:
      'Instalación de rampas y adecuación de accesos para personas con discapacidad en la sede central.',
    currency: 'DOP',
    createdAt: new Date('2026-01-15T08:00:00Z').toISOString(),
    startDate: '2026-02-01',
    endDate: '2026-04-30',
    offSchedule: false,
    supportingDocumentationUrls: [],
    requester: {
      name: 'Charlie Peña',
      email: 'charlie@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Charlie+Pena',
    },
    items: [
      {
        accountId: '2.2.7.1.01',
        name: 'Mantenimiento y reparaciones menores',
        detail: 'Obras de accesibilidad',
        quantity: 1,
        unitPrice: 850000,
        total: 850000,
      },
    ],
    comments: [],
  },
  {
    id: 'VIND-001',
    area: 'Viceministerio de Industrias Culturales',
    proyecto: 'Celebración del Día Nacional del Larimar',
    amount: 350000,
    status: 'Modificación',
    justification:
      'Exposición artesanal y talleres conmemorativos del Día Nacional del Larimar.',
    currency: 'DOP',
    createdAt: new Date('2026-02-10T12:00:00Z').toISOString(),
    startDate: '2026-03-20',
    endDate: '2026-03-22',
    offSchedule: false,
    supportingDocumentationUrls: [],
    requester: {
      name: 'Paola Carter',
      email: 'paola.carter@example.com',
      role: 'user',
      avatarUrl: 'https://ui-avatars.com/api/?name=Paola+Carter',
    },
    items: [
      {
        accountId: '2.2.8.7.06',
        name: 'Organización de ferias y eventos',
        detail: 'Montaje de stands artesanales',
        quantity: 1,
        unitPrice: 350000,
        total: 350000,
      },
    ],
    comments: [
      {
        user: {
          name: 'Eurys Paredes',
          email: 'eurys.paredes@cultura.gob.do',
          role: 'admin',
          avatarUrl: DEFAULT_ADMIN_AVATAR,
        },
        text: 'Favor detallar el desglose de costos por stand y expositor.',
        createdAt: new Date('2026-02-12T15:00:00Z').toISOString(),
      },
    ],
  },
];

interface FallbackStore {
  areas: AreaDetails[];
  projects: Project[];
  requests: BudgetRequest[];
  monitoringMap: Map<string, PoaMonitoringData>;
  reportJustifications: Map<number, Record<string, string>>;
  counters: Record<string, number>;
}

const globalForStore = globalThis as unknown as {
  __sistempreFallbackStore?: FallbackStore;
};

function getStore(): FallbackStore {
  if (!globalForStore.__sistempreFallbackStore) {
    const initialCounters: Record<string, number> = {};
    for (const req of initialFallbackRequests) {
      const [prefix, numStr] = req.id.split('-');
      const num = parseInt(numStr || '0', 10);
      if (!isNaN(num)) {
        initialCounters[prefix] = Math.max(initialCounters[prefix] || 0, num);
      }
    }
    globalForStore.__sistempreFallbackStore = {
      areas: [...initialFallbackAreas],
      projects: initialFallbackProjects.map((p) => ({ ...p, subProducts: [...(p.subProducts || [])] })),
      requests: [...initialFallbackRequests],
      monitoringMap: new Map<string, PoaMonitoringData>(),
      reportJustifications: new Map<number, Record<string, string>>(),
      counters: initialCounters,
    };
  }
  if (!globalForStore.__sistempreFallbackStore.reportJustifications) {
    globalForStore.__sistempreFallbackStore.reportJustifications = new Map<number, Record<string, string>>();
  }
  return globalForStore.__sistempreFallbackStore;
}

const isBrowser = typeof window !== 'undefined';
const hasFirestoreConfig = hasRealFirebaseConfig;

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

export const getAreas = async (): Promise<AreaDetails[]> => {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch('/api/areas', { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Fallback below
    }
  }

  if (hasFirestoreConfig && db && db.app) {
    try {
      const areasCollection = collection(db, 'areas');
      const q = query(areasCollection, orderBy('name'));
      const snapshot = await getDocs(q);
      const areasRaw = snapshot.docs.map(
        (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as AreaDetails
      );

      if (areasRaw.length > 0) {
        const uniqueAreasMap = new Map<string, AreaDetails>();
        areasRaw.forEach((area) => {
          if (!uniqueAreasMap.has(area.name)) {
            uniqueAreasMap.set(area.name, area);
          }
        });
        return Array.from(uniqueAreasMap.values());
      }
    } catch (err) {
      console.warn('Using fallback areas data:', (err as Error)?.message);
    }
  }
  return getStore().areas;
};

export const getProjects = async (): Promise<Project[]> => {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch('/api/projects', { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Fallback below
    }
  }

  if (hasFirestoreConfig && db && db.app) {
    try {
      const projectsCollection = collection(db, 'projects');
      const subProductsCollection = collection(db, 'subproducts');

      const projectsQuery = query(projectsCollection, orderBy('name'));
      const projectsSnapshot = await getDocs(projectsQuery);
      const projects = projectsSnapshot.docs.map(
        (docSnap) => ({ ...docSnap.data(), id: docSnap.id }) as Project
      );

      if (projects.length > 0) {
        const subProductsSnapshot = await getDocs(subProductsCollection);
        const allSubProducts = subProductsSnapshot.docs.map(
          (docSnap) => ({ ...docSnap.data(), id: docSnap.id }) as SubProduct
        );

        return projects.map((project) => ({
          ...project,
          subProducts: allSubProducts.filter((sp) => sp.projectId === project.id),
        }));
      }
    } catch (err) {
      console.warn('Using fallback projects data:', (err as Error)?.message);
    }
  }
  return getStore().projects;
};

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
        newData[key] = value.map((item) =>
          item instanceof Timestamp
            ? item.toDate().toISOString()
            : item && typeof item === 'object'
              ? convertFirestoreTimestamps(item)
              : item
        );
      } else {
        newData[key] = value;
      }
    }
  }
  return newData;
};

export const getRequests = async (): Promise<BudgetRequest[]> => {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch('/api/requests', { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Fallback below
    }
  }

  if (hasFirestoreConfig && db && db.app) {
    try {
      const requestsCollection = collection(db, 'requests');
      const offScheduleRequestsCollection = collection(db, 'offScheduleRequests');
      const standardQuery = query(requestsCollection, orderBy('createdAt', 'desc'));
      const offScheduleQuery = query(offScheduleRequestsCollection, orderBy('createdAt', 'desc'));

      const [standardSnapshot, offScheduleSnapshot] = await Promise.all([
        getDocs(standardQuery),
        getDocs(offScheduleQuery),
      ]);

      const standardRequests = standardSnapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: docSnap.id, ...convertedData } as BudgetRequest;
      });

      const offScheduleRequests = offScheduleSnapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        return { id: docSnap.id, ...convertedData } as BudgetRequest;
      });

      const allRequests = [...standardRequests, ...offScheduleRequests];

      if (allRequests.length > 0) {
        allRequests.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return allRequests;
      }
    } catch (err) {
      console.warn('Using fallback requests data:', (err as Error)?.message);
    }
  }

  return [...getStore().requests].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getRequestById = async (id: string): Promise<BudgetRequest | null> => {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(id)}`, { cache: 'no-store' });
      if (res.ok) return await res.json();
      if (res.status === 404) return null;
    } catch {
      // Fallback below
    }
  }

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
      console.warn('Using fallback for getRequestById:', (err as Error)?.message);
    }
  }

  return getStore().requests.find((r) => r.id === id) || null;
};

export const getProjectsByArea = (area: Area, allProjects: Project[]) => {
  return allProjects.filter((p) => p.area === area);
};

function getNextFallbackId(acronym: string): string {
  const store = getStore();
  const existingMax = store.requests
    .filter((r) => r.id.startsWith(`${acronym}-`))
    .reduce((max, r) => {
      const num = parseInt(r.id.split('-')[1] || '0', 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
  const nextNumber = Math.max(store.counters[acronym] || 0, existingMax) + 1;
  store.counters[acronym] = nextNumber;
  return `${acronym}-${String(nextNumber).padStart(3, '0')}`;
}

export const addRequest = async (
  request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>,
  requester: User
): Promise<BudgetRequest> => {
  const store = getStore();
  const acronym = areaAcronyms[request.area] || 'DPD';

  if (hasFirestoreConfig && db && db.app) {
    try {
      const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
      const targetCollection = collection(db, targetCollectionName);
      const counterRef = doc(db, 'counters', `${targetCollectionName}-${acronym}`);

      // Compute current max ID suffix outside or seed counter if missing so deletions never collide
      const existingSnap = await getDocs(query(targetCollection, where('area', '==', request.area)));
      const maxExisting = existingSnap.docs.reduce((max, d) => {
        const parts = d.id.split('-');
        const num = parseInt(parts[parts.length - 1] || '0', 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, 0);

      const newId = await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterRef);
        const currentLast = counterDoc.exists() ? Number(counterDoc.data().lastNumber || 0) : 0;
        const nextNum = Math.max(currentLast, maxExisting) + 1;
        const generatedId = `${acronym}-${String(nextNum).padStart(3, '0')}`;

        transaction.set(counterRef, { lastNumber: nextNum, acronym }, { merge: true });

        const docRef = doc(targetCollection, generatedId);
        transaction.set(docRef, {
          ...request,
          id: generatedId,
          createdAt: new Date(),
          status: 'Pending' as const,
          comments: [],
          requester,
        });

        return generatedId;
      });

      const docRef = doc(targetCollection, newId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        const convertedData = convertFirestoreTimestamps(data);
        const req = { ...convertedData } as BudgetRequest;
        store.requests.unshift(req);
        return req;
      }
    } catch (err) {
      console.warn('Firestore error adding request, persisting in fallback:', (err as Error)?.message);
    }
  }

  const newId = getNextFallbackId(acronym);
  const created: BudgetRequest = {
    ...request,
    id: newId,
    createdAt: new Date().toISOString(),
    status: 'Pending',
    comments: [],
    requester,
  };
  store.requests.unshift(created);
  return created;
};

export const editRequest = async (
  id: string,
  requestData: EditRequestData,
  currentUser: User
): Promise<BudgetRequest | null> => {
  const store = getStore();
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
        const originalRequest = convertFirestoreTimestamps(
          originalRequestSnap.data()
        ) as BudgetRequest;
        const currentComments = originalRequest.comments || [];
        const updatedData = {
          ...requestData,
          status: newStatus,
          comments: [...currentComments, newComment],
        };
        await updateDoc(requestRef, updatedData as any);
        const updated = await getRequestById(id);
        if (updated) {
          const idx = store.requests.findIndex((r) => r.id === id);
          if (idx !== -1) store.requests[idx] = updated;
          return updated;
        }
      }
    } catch (err) {
      console.warn('Firestore editRequest fallback to in-memory:', (err as Error)?.message);
    }
  }

  const idx = store.requests.findIndex((r) => r.id === id);
  if (idx !== -1) {
    const currentComments = store.requests[idx].comments || [];
    store.requests[idx] = {
      ...store.requests[idx],
      ...requestData,
      status: newStatus,
      comments: [...currentComments, newComment],
    } as BudgetRequest;
    return store.requests[idx];
  }
  return null;
};

export const updateRequestStatus = async (
  id: string,
  status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión',
  comment: string,
  currentUser: User,
  approvedAmount?: number
) => {
  const store = getStore();
  const request = await getRequestById(id);
  if (!request) {
    console.error(`No request found with ID: ${id}`);
    return null;
  }

  const newComment: Comment = {
    user: currentUser,
    text: comment,
    createdAt: new Date().toISOString(),
  };

  if (hasFirestoreConfig && db && db.app) {
    try {
      const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
      const requestRef = doc(db, targetCollectionName, id);

      const updateData: any = {
        status,
        comments: [...(request.comments || []), newComment],
      };

      if (status === 'Approved') {
        updateData.approvedAmount = approvedAmount ?? request.amount;
      } else if (status !== 'Archived') {
        updateData.approvedAmount = null;
      }

      await updateDoc(requestRef, updateData);
      const updated = await getRequestById(id);
      if (updated) {
        const idx = store.requests.findIndex((r) => r.id === id);
        if (idx !== -1) store.requests[idx] = updated;
      }
      return updated;
    } catch (err) {
      console.warn('Firestore updateRequestStatus fallback to in-memory:', (err as Error)?.message);
    }
  }

  const idx = store.requests.findIndex((r) => r.id === id);
  if (idx !== -1) {
    store.requests[idx].status = status;
    if (status === 'Approved') {
      store.requests[idx].approvedAmount = approvedAmount ?? request.amount;
    } else if (status !== 'Archived') {
      store.requests[idx].approvedAmount = undefined;
    }
    store.requests[idx].comments = [...(store.requests[idx].comments || []), newComment];
    return store.requests[idx];
  }
  return null;
};

export const addRequestComment = async (
  id: string,
  text: string,
  currentUser: User
): Promise<Comment | null> => {
  const store = getStore();
  const trimmed = text.trim();
  if (!trimmed) return null;

  const request = await getRequestById(id);
  if (!request) {
    return null;
  }

  const newComment: Comment = {
    user: currentUser,
    text: trimmed,
    createdAt: new Date().toISOString(),
  };

  if (hasFirestoreConfig && db && db.app) {
    try {
      const targetCollectionName = request.offSchedule ? 'offScheduleRequests' : 'requests';
      const requestRef = doc(db, targetCollectionName, id);
      const updatedComments = [...(request.comments || []), newComment];
      await updateDoc(requestRef, { comments: updatedComments });
      const idx = store.requests.findIndex((r) => r.id === id);
      if (idx !== -1) {
        store.requests[idx].comments = updatedComments;
      }
      return newComment;
    } catch (err) {
      console.warn('Firestore addRequestComment fallback to in-memory:', (err as Error)?.message);
    }
  }

  const idx = store.requests.findIndex((r) => r.id === id);
  if (idx !== -1) {
    store.requests[idx].comments = [...(store.requests[idx].comments || []), newComment];
    return newComment;
  }
  return null;
};

export const deleteRequest = async (id: string): Promise<boolean> => {
  const store = getStore();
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
      console.warn('Error deleting request from Firestore, removing from in-memory:', error);
    }
  }
  store.requests = store.requests.filter((r) => r.id !== id);
  return true;
};

export const getMonthlyHistoricalData = async (
  areaName?: string,
  year?: number
): Promise<HistoricalData[]> => {
  const requests = await getRequests();

  let filteredRequests = areaName ? requests.filter((req) => req.area === areaName) : requests;
  if (year) {
    filteredRequests = filteredRequests.filter(
      (req) => new Date(req.createdAt).getFullYear() === year
    );
  }

  const monthlyData: { [key: string]: { requested: number; approved: number } } = {};
  const monthNames = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];

  filteredRequests.forEach((req) => {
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

    if (yearA !== yearB) {
      return parseInt(yearA, 10) - parseInt(yearB, 10);
    }

    return monthNames.indexOf(monthA) - monthNames.indexOf(monthB);
  });

  return sortedMonths.map((monthYear) => ({
    month: monthYear.split(' ')[0],
    requested: monthlyData[monthYear].requested,
    approved: monthlyData[monthYear].approved,
  }));
};

export const updateProject = async (
  id: string,
  data: Partial<Omit<Project, 'id' | 'subProducts'>>
) => {
  const store = getStore();
  if (hasFirestoreConfig && db && db.app) {
    try {
      const projectRef = doc(db, 'projects', id);
      await updateDoc(projectRef, data);
    } catch (err) {
      console.warn('Firestore updateProject fallback:', (err as Error)?.message);
    }
  }
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx !== -1) {
    store.projects[idx] = { ...store.projects[idx], ...data };
  }
};

export const createProjectInDb = async (
  data: Partial<Omit<Project, 'id' | 'subProducts'>>
): Promise<string | null> => {
  const store = getStore();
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
      console.warn('Firestore createProjectInDb fallback:', (error as Error)?.message);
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
  store.projects.push(newProj);
  return newId;
};

export const createSubProduct = async (data: Partial<Omit<SubProduct, 'id'>>) => {
  const store = getStore();
  let newId = `SP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  if (hasFirestoreConfig && db && db.app) {
    try {
      const subProductsCollection = collection(db, 'subproducts');
      const docRef = await addDoc(subProductsCollection, data);
      newId = docRef.id;
    } catch (err) {
      console.warn('Firestore createSubProduct fallback:', (err as Error)?.message);
    }
  }
  if (data.projectId) {
    const proj = store.projects.find((p) => p.id === data.projectId);
    if (proj) {
      proj.subProducts = proj.subProducts || [];
      proj.subProducts.push({ id: newId, ...data } as SubProduct);
    }
  }
};

export const updateSubProduct = async (
  id: string,
  data: Partial<Omit<SubProduct, 'id' | 'projectId'>>
) => {
  const store = getStore();
  if (hasFirestoreConfig && db && db.app) {
    try {
      const subProductRef = doc(db, 'subproducts', id);
      await updateDoc(subProductRef, data);
    } catch (err) {
      console.warn('Firestore updateSubProduct fallback:', (err as Error)?.message);
    }
  }
  for (const proj of store.projects) {
    if (proj.subProducts) {
      const spIdx = proj.subProducts.findIndex((sp) => sp.id === id);
      if (spIdx !== -1) {
        proj.subProducts[spIdx] = { ...proj.subProducts[spIdx], ...data };
        break;
      }
    }
  }
};

export const deleteSubProduct = async (id: string) => {
  const store = getStore();
  if (hasFirestoreConfig && db && db.app) {
    try {
      const subProductRef = doc(db, 'subproducts', id);
      await deleteDoc(subProductRef);
    } catch (err) {
      console.warn('Firestore deleteSubProduct fallback:', (err as Error)?.message);
    }
  }
  for (const proj of store.projects) {
    if (proj.subProducts) {
      proj.subProducts = proj.subProducts.filter((sp) => sp.id !== id);
    }
  }
};

export async function getPoaMonitoringData(year: number): Promise<PoaMonitoringData[]> {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch(`/api/poa-monitoring?year=${year}`, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // Fallback below
    }
  }

  if (hasFirestoreConfig && db && db.app) {
    try {
      const poaMonitoringCollection = collection(db, 'poa-monitoring');
      const q = query(poaMonitoringCollection, where('year', '==', year));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(
        (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as PoaMonitoringData
      );
      if (list.length > 0) return list;
    } catch (err) {
      console.warn('Firestore getPoaMonitoringData fallback:', (err as Error)?.message);
    }
  }
  return Array.from(getStore().monitoringMap.values()).filter((d) => d.year === year);
}

export async function updatePoaMonitoringData({
  projectId,
  subProductId,
  year,
  quarters,
}: Omit<PoaMonitoringData, 'id'>) {
  if (isBrowser && !hasFirestoreConfig) {
    const res = await fetch('/api/poa-monitoring', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, subProductId, year, quarters }),
    });
    if (!res.ok) {
      throw new Error(`Error al guardar monitoreo POA (${res.status})`);
    }
    return;
  }

  const docId = `${projectId}-${subProductId}-${year}`;
  if (hasFirestoreConfig && db && db.app) {
    try {
      const poaMonitoringCollection = collection(db, 'poa-monitoring');
      const docRef = doc(poaMonitoringCollection, docId);
      await setDoc(docRef, { projectId, subProductId, year, quarters }, { merge: true });
    } catch (err) {
      console.warn('Firestore updatePoaMonitoringData fallback:', (err as Error)?.message);
    }
  }
  getStore().monitoringMap.set(docId, { id: docId, projectId, subProductId, year, quarters });
}

export async function getPoaReportJustifications(year: number): Promise<Record<string, string>> {
  if (isBrowser && !hasFirestoreConfig) {
    try {
      const res = await fetch(`/api/poa-justifications?year=${year}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data?.entries && typeof data.entries === 'object' ? data.entries : {};
      }
    } catch {
      // Fallback below
    }
  }

  const docId = `report-${year}`;
  if (hasFirestoreConfig && db && db.app) {
    try {
      const docRef = doc(db, 'poa-report-justifications', docId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const raw = snap.data()?.entries;
        if (raw && typeof raw === 'object') {
          return raw as Record<string, string>;
        }
      }
    } catch (err) {
      console.warn('Firestore getPoaReportJustifications fallback:', (err as Error)?.message);
    }
  }

  return { ...(getStore().reportJustifications.get(year) || {}) };
}

export async function savePoaReportJustifications(
  year: number,
  entries: Record<string, string>
): Promise<void> {
  if (isBrowser && !hasFirestoreConfig) {
    const res = await fetch('/api/poa-justifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, entries }),
    });
    if (!res.ok) {
      throw new Error(`Error al guardar justificaciones POA (${res.status})`);
    }
    return;
  }

  const existing = getStore().reportJustifications.get(year) || {};
  const merged = { ...existing, ...entries };
  getStore().reportJustifications.set(year, merged);

  const docId = `report-${year}`;
  if (hasFirestoreConfig && db && db.app) {
    try {
      const docRef = doc(db, 'poa-report-justifications', docId);
      await setDoc(
        docRef,
        {
          year,
          entries: merged,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Firestore savePoaReportJustifications fallback:', (err as Error)?.message);
    }
  }
}

export interface ProjectImportSubProductInput {
  subProductId?: string;
  name: string;
  annualGoal?: number;
  unitOfMeasure?: string;
}

export interface ProjectImportInputItem {
  projectId?: string;
  year: number;
  area: Area;
  name: string;
  assignedAmount?: number;
  strategicAxis?: string;
  strategicObjective?: string;
  igpProduct?: string;
  budgetProgram?: string;
  subProducts: ProjectImportSubProductInput[];
}

export interface ProjectImportResult {
  createdProjects: number;
  updatedProjects: number;
  createdSubProducts: number;
  updatedSubProducts: number;
}

function normalizeLookupKey(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function stripUndefinedFields<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

export async function bulkUpsertProjectsFromImport(
  items: ProjectImportInputItem[]
): Promise<ProjectImportResult> {
  const existingProjects = await getProjects();
  const store = getStore();

  const byId = new Map<string, Project>();
  const byYearName = new Map<string, Project>();

  for (const p of existingProjects) {
    byId.set(p.id, p);
    const yr = p.year ?? new Date().getFullYear();
    byYearName.set(`${yr}::${normalizeLookupKey(p.name)}`, p);
  }

  let createdProjects = 0;
  let updatedProjects = 0;
  let createdSubProducts = 0;
  let updatedSubProducts = 0;

  type BatchOp =
    | { kind: 'set'; collectionName: 'projects' | 'subproducts'; id: string; data: Record<string, unknown> }
    | { kind: 'update'; collectionName: 'projects' | 'subproducts'; id: string; data: Record<string, unknown> };

  const batchOps: BatchOp[] = [];
  const useFirestore = Boolean(hasFirestoreConfig && db && db.app);

  for (const item of items) {
    const cleanName = item.name.trim().replace(/\s+/g, ' ');
    const lookupKey = `${item.year}::${normalizeLookupKey(cleanName)}`;
    const existing =
      (item.projectId ? byId.get(item.projectId.trim()) : undefined) || byYearName.get(lookupKey);

    let targetProjectId: string;
    let targetProject: Project;

    if (existing) {
      targetProjectId = existing.id;
      const updates: Record<string, unknown> = {
        name: cleanName,
        area: item.area,
        year: item.year,
      };
      if (item.assignedAmount !== undefined) updates.assignedAmount = item.assignedAmount;
      if (item.strategicAxis !== undefined && item.strategicAxis !== '') {
        updates.strategicAxis = item.strategicAxis;
      }
      if (item.strategicObjective !== undefined && item.strategicObjective !== '') {
        updates.strategicObjective = item.strategicObjective;
      }
      if (item.igpProduct !== undefined && item.igpProduct !== '') {
        updates.igpProduct = item.igpProduct;
      }
      if (item.budgetProgram !== undefined && item.budgetProgram !== '') {
        updates.budgetProgram = item.budgetProgram;
      }

      batchOps.push({
        kind: 'update',
        collectionName: 'projects',
        id: targetProjectId,
        data: stripUndefinedFields(updates),
      });

      targetProject = {
        ...existing,
        ...updates,
        subProducts: [...(existing.subProducts || [])],
      } as Project;
      byId.set(targetProjectId, targetProject);
      byYearName.set(lookupKey, targetProject);

      const storeIdx = store.projects.findIndex((p) => p.id === targetProjectId);
      if (storeIdx !== -1) {
        store.projects[storeIdx] = targetProject;
      }
      updatedProjects += 1;
    } else {
      targetProjectId = useFirestore
        ? doc(collection(db, 'projects')).id
        : `PROJ-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

      const newProjDoc = stripUndefinedFields({
        name: cleanName,
        area: item.area,
        year: item.year,
        assignedAmount: item.assignedAmount ?? 0,
        strategicAxis: item.strategicAxis || '',
        strategicObjective: item.strategicObjective || '',
        igpProduct: item.igpProduct || '',
        budgetProgram: item.budgetProgram || '',
      });

      batchOps.push({
        kind: 'set',
        collectionName: 'projects',
        id: targetProjectId,
        data: newProjDoc,
      });

      targetProject = {
        id: targetProjectId,
        name: cleanName,
        area: item.area,
        year: item.year,
        assignedAmount: item.assignedAmount ?? 0,
        strategicAxis: item.strategicAxis || '',
        strategicObjective: item.strategicObjective || '',
        igpProduct: item.igpProduct || '',
        budgetProgram: item.budgetProgram || '',
        subProducts: [],
      };
      byId.set(targetProjectId, targetProject);
      byYearName.set(lookupKey, targetProject);
      store.projects.push(targetProject);
      createdProjects += 1;
    }

    const existingSubs = targetProject.subProducts || [];
    const subById = new Map(existingSubs.map((sp) => [sp.id, sp]));
    const subByName = new Map(
      existingSubs.map((sp) => [normalizeLookupKey(sp.name), sp])
    );

    for (const spInput of item.subProducts) {
      const cleanSpName = spInput.name.trim().replace(/\s+/g, ' ');
      if (!cleanSpName) continue;

      const spKey = normalizeLookupKey(cleanSpName);
      const existingSp =
        (spInput.subProductId ? subById.get(spInput.subProductId.trim()) : undefined) ||
        subByName.get(spKey);

      if (existingSp) {
        const spUpdates: Record<string, unknown> = {
          name: cleanSpName,
          projectId: targetProjectId,
          projectName: cleanName,
        };
        if (spInput.annualGoal !== undefined) spUpdates.annualGoal = spInput.annualGoal;
        if (spInput.unitOfMeasure !== undefined && spInput.unitOfMeasure !== '') {
          spUpdates.unitOfMeasure = spInput.unitOfMeasure;
        }

        batchOps.push({
          kind: 'update',
          collectionName: 'subproducts',
          id: existingSp.id,
          data: stripUndefinedFields(spUpdates),
        });

        const updatedSp: SubProduct = {
          ...existingSp,
          ...spUpdates,
        } as SubProduct;
        const idx = existingSubs.findIndex((s) => s.id === existingSp.id);
        if (idx !== -1) existingSubs[idx] = updatedSp;
        subById.set(existingSp.id, updatedSp);
        subByName.set(spKey, updatedSp);
        updatedSubProducts += 1;
      } else {
        const newSpId = useFirestore
          ? doc(collection(db, 'subproducts')).id
          : `SP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;

        const newSpDoc = stripUndefinedFields({
          projectId: targetProjectId,
          projectName: cleanName,
          name: cleanSpName,
          annualGoal: spInput.annualGoal ?? 0,
          unitOfMeasure: spInput.unitOfMeasure || 'Unidad',
          budgetItems: [],
        });

        batchOps.push({
          kind: 'set',
          collectionName: 'subproducts',
          id: newSpId,
          data: newSpDoc,
        });

        const createdSp: SubProduct = {
          id: newSpId,
          projectId: targetProjectId,
          projectName: cleanName,
          name: cleanSpName,
          annualGoal: spInput.annualGoal ?? 0,
          unitOfMeasure: spInput.unitOfMeasure || 'Unidad',
          budgetItems: [],
        };
        existingSubs.push(createdSp);
        subById.set(newSpId, createdSp);
        subByName.set(spKey, createdSp);
        createdSubProducts += 1;
      }
    }

    targetProject.subProducts = existingSubs;
  }

  if (useFirestore && batchOps.length > 0) {
    const CHUNK_SIZE = 400;
    for (let i = 0; i < batchOps.length; i += CHUNK_SIZE) {
      const chunk = batchOps.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const op of chunk) {
        const ref = doc(db, op.collectionName, op.id);
        if (op.kind === 'set') {
          batch.set(ref, op.data);
        } else {
          batch.update(ref, op.data);
        }
      }
      await batch.commit();
    }
  }

  return {
    createdProjects,
    updatedProjects,
    createdSubProducts,
    updatedSubProducts,
  };
}

