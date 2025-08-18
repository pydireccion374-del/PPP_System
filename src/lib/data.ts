
import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, Project } from '@/lib/types';
import { accountingAccounts } from '@/lib/accounting-data';
import { projects } from '@/lib/projects-data';
import { users, initialRequests } from '@/lib/requests-data';


// Simulate getting the current user. In a real app, this would come from an auth provider.
export const getCurrentUser = (): User => {
    // This is a placeholder. In a real app, you would get the current user from your auth provider.
    const loggedInUserEmail = 'eurys.paredes@cultura.gob.do'; // or get from a client-side auth state
    const user = Object.values(users).find(u => u.email === loggedInUserEmail);

    if (user) {
        return user;
    }
    
    // Fallback for unknown users
    return {
        name: loggedInUserEmail.split('@')[0],
        avatarUrl: `https://ui-avatars.com/api/?name=${loggedInUserEmail.split('@')[0]}&background=random`,
        email: loggedInUserEmail,
        role: 'user', // Default to 'user' role for unknown users
    };
}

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


export const historicalData: Record<string, HistoricalData[]> = {
  'PROJ-041': [
    { month: 'Enero', requested: 28000000, approved: 27500000 },
    { month: 'Febrero', requested: 31000000, approved: 30000000 },
  ],
  'PROJ-055': [
    { month: 'Marzo', requested: 1200000, approved: 1100000 },
    { month: 'Abril', requested: 1400000, approved: 1350000 },
  ],
  'PROJ-120': [
    { month: 'Mayo', requested: 3500000, approved: 3400000 },
    { month: 'Junio', requested: 3200000, approved: 3100000 },
  ],
  'Dirección de Comunicaciones': [
    { month: 'Enero', requested: 195000, approved: 176000 },
    { month: 'Febrero', requested: 165000, approved: 146000 },
    { month: 'Marzo', requested: 225000, approved: 211000 },
    { month: 'Abril', requested: 205000, approved: 186000 },
    { month: 'Mayo', requested: 255000, approved: 226000 },
    { month: 'Junio', requested: 240000, approved: 216000 },
  ],
  'Dirección de Tecnología de la Información y Comunicaciones': [
    { month: 'Enero', requested: 270000, approved: 236000 },
    { month: 'Febrero', requested: 240000, approved: 206000 },
    { month: 'Marzo', requested: 300000, approved: 271000 },
    { month: 'Abril', requested: 280000, approved: 246000 },
    { month: 'Mayo', requested: 330000, approved: 286000 },
    { month: 'Junio', requested: 315000, approved: 276000 },
  ],
  'Viceministerio de Identidad Cultural y Ciudadanía': [
    { month: 'Enero', requested: 360000, approved: 308000 },
    { month: 'Febrero', requested: 330000, approved: 278000 },
    { month: 'Marzo', requested: 390000, approved: 343000 },
    { month: 'Abril', requested: 370000, approved: 318000 },
    { month: 'Mayo', requested: 420000, approved: 358000 },
    { month: 'Junio', requested: 405000, approved: 348000 },
  ],
  'Dirección de Recursos Humanos': [
    { month: 'Enero', requested: 240000, approved: 212000 },
    { month: 'Febrero', requested: 210000, approved: 182000 },
    { month: 'Marzo', requested: 270000, approved: 247000 },
    { month: 'Abril', requested: 250000, approved: 222000 },
    { month: 'Mayo', requested: 300000, approved: 262000 },
    { month: 'Junio', requested: 285000, approved: 252000 },
  ],
  'general': [
    { month: 'Enero', requested: 5500000, approved: 5200000 },
    { month: 'Febrero', requested: 4800000, approved: 4500000 },
    { month: 'Marzo', requested: 6200000, approved: 6000000 },
    { month: 'Abril', requested: 5800000, approved: 5600000 },
    { month: 'Mayo', requested: 6500000, approved: 6300000 },
    { month: 'Junio', requested: 6100000, approved: 5900000 },
  ],
};



// To persist data across hot reloads in development, we use a global variable
const globalForDb = global as unknown as {
  db: {
    requests: BudgetRequest[];
    projects: Project[];
  };
};

const db =
  globalForDb.db ||
  (globalForDb.db = {
    requests: initialRequests,
    projects
  });

export const getRequests = (): BudgetRequest[] => {
  // Always return a direct reference to the "live" data, sorted as required.
  return db.requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getRequestById = (id: string) => {
  return db.requests.find(req => req.id.trim() === id.trim());
};

export const getProjectsByArea = (area: Area) => {
  return db.projects.filter(p => p.area === area);
}

export const addRequest = (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>) => {
  const acronym = areaAcronyms[request.area] || 'DPD';
  // Count requests only for the specific area to generate a new sequential ID
  const areaRequestsCount = db.requests.filter(r => r.area === request.area).length;
  const newId = `${acronym}-${String(areaRequestsCount + 1).padStart(3, '0')}`;
  
  const newRequest: BudgetRequest = {
    ...request,
    id: newId,
    createdAt: new Date().toISOString(),
    status: 'Pending',
    comments: [],
    requester: getCurrentUser(),
  };
  db.requests.unshift(newRequest);
  return newRequest;
};

export const editRequest = (id: string, requestData: Omit<BudgetRequest, 'id' | 'createdAt' | 'comments' | 'requester' | 'currency'> & { status?: 'En revisión' | 'Archived' }) => {
    const requestIndex = db.requests.findIndex(req => req.id === id);
    if (requestIndex === -1) {
        return null;
    }

    const originalRequest = db.requests[requestIndex];
    const currentUser = getCurrentUser();

    const canEdit = (originalRequest.status === 'Modificación' && originalRequest.requester.email === currentUser.email) || currentUser.role === 'admin';

    if (!canEdit) {
        return null; // O manejar como un error
    }

    const newStatus = requestData.status || 'En revisión';
    let commentText = 'Solicitud modificada y reenviada para aprobación.';
    if (newStatus === 'Archived') {
        commentText = 'Solicitud archivada por el usuario durante la modificación.';
    }

    const updatedRequest: BudgetRequest = {
        ...originalRequest,
        ...requestData,
        status: newStatus,
        comments: [
            ...originalRequest.comments,
            {
                user: currentUser,
                text: commentText,
                createdAt: new Date().toISOString(),
            },
        ],
    };
    db.requests[requestIndex] = updatedRequest;
    return updatedRequest;
}

export const updateRequestStatus = (id: string, status: 'Approved' | 'Rejected' | 'Modificación' | 'Archived' | 'En revisión', comment: string, approvedAmount?: number) => {
  const requestIndex = db.requests.findIndex(req => req.id === id);
  if (requestIndex > -1) {
    const request = db.requests[requestIndex];
    request.status = status;
    if (status === 'Approved') {
        request.approvedAmount = approvedAmount ?? request.amount;
    } else if (status !== 'Archived') { // Don't delete approved amount when archiving
        delete request.approvedAmount;
    }
    if (comment) {
        request.comments.push({
          user: getCurrentUser(), 
          text: comment,
          createdAt: new Date().toISOString(),
        });
    }
    db.requests[requestIndex] = request;
    return request;
  }
  return null;
};

export const deleteRequest = (id: string) => {
    const requestIndex = db.requests.findIndex(req => req.id === id);
    if (requestIndex > -1) {
        db.requests.splice(requestIndex, 1);
        return true;
    }
    return false;
}

export const getMonthlyHistoricalData = (): HistoricalData[] => {
    const requests = getRequests();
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
