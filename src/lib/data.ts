import type { BudgetRequest, HistoricalData, User, Area, AreaDetails, AccountingAccount, Project } from '@/lib/types';

const users: { [key: string]: User } = {
  alice: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100.png' },
  bob: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100.png' },
  charlie: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100.png' },
  diana: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100.png' },
  eve: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100.png' },
  frank: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100.png' },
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

export const accountingAccounts: AccountingAccount[] = [
    { id: '5101', name: 'Sueldos y Salarios' },
    { id: '5102', name: 'Publicidad y Propaganda' },
    { id: '5103', name: 'Alquileres y Arrendamientos' },
    { id: '5104', name: 'Suministros de Oficina' },
    { id: '5105', name: 'Servicios Básicos (Agua, Luz, Teléfono)' },
    { id: '5201', name: 'Viáticos y Gastos de Viaje' },
    { id: '5202', name: 'Mantenimiento y Reparaciones' },
    { id: '5203', name: 'Honorarios Profesionales' },
    { id: '5204', name: 'Combustibles y Lubricantes' },
    { id: '1504', name: 'Equipo de Cómputo y Software' },
];

export const projects: Project[] = [
    { id: 'PROJ-01', name: 'Festival de Teatro', area: 'Viceministerio de Creatividad y Formación Artística' },
    { id: 'PROJ-02', name: 'Conciertos en el Parque', area: 'Viceministerio de Creatividad y Formación Artística' },
    { id: 'PROJ-03', name: 'Digitalización de Archivos Históricos', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-04', name: 'Restauración de Monumentos', area: 'Viceministerio de Patrimonio Cultural' },
    { id: 'PROJ-05', name: 'Campaña de Promoción Turística', area: 'Dirección de Comunicaciones' },
    { id: 'PROJ-06', name: 'Sistema de Gestión Interna', area: 'Dirección de Tecnología de la Información y Comunicaciones' },
];


export const requests: BudgetRequest[] = [
  {
    id: 'REQ-001',
    area: 'Dirección de Comunicaciones',
    proyecto: 'Campaña de Promoción Turística',
    amount: 5000,
    assignedAmount: 5000,
    currency: 'USD',
    justification: 'Campaña de redes sociales para el Q3 dirigida a nuevos segmentos demográficos. El presupuesto cubre gastos de publicidad, creación de contenido y colaboraciones con influencers. Esperamos un aumento del 20% en la interacción y un 10% en la generación de leads.',
    requester: users.alice,
    createdAt: '2023-08-01T10:00:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/campaign-brief', 'https://example.com/market-analysis'],
    comments: [
      { user: users.diana, text: 'Luce bien, aprobado.', createdAt: '2023-08-02T14:30:00Z' },
    ],
    items: [
        { accountId: '5102', name: 'Publicidad y Propaganda', quantity: 1, total: 3000 },
        { accountId: '5203', name: 'Honorarios Profesionales', quantity: 5, total: 2000 },
    ]
  },
  {
    id: 'REQ-002',
    area: 'Dirección de Tecnología de la Información y Comunicaciones',
    proyecto: 'Sistema de Gestión Interna',
    amount: 12000,
    assignedAmount: 11000,
    currency: 'USD',
    justification: 'Nuevo hardware de prueba para el equipo de QA. Nuestro equipo actual está desactualizado y causa cuellos de botella en el ciclo de lanzamiento. Esta inversión acelerará las pruebas en un 30%.',
    requester: users.bob,
    createdAt: '2023-08-05T11:20:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/hardware-quote-1', 'https://example.com/performance-report'],
    comments: [
        { user: users.diana, text: 'Aprobado con una ligera reducción.', createdAt: '2023-08-06T10:00:00Z' }
    ],
    items: [
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 2, total: 8000 },
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 1, total: 4000 },
    ]
  },
  {
    id: 'REQ-003',
    area: 'Viceministerio de Industrias Culturales',
    amount: 3500,
    currency: 'USD',
    justification: 'Suscripción de equipo para una nueva herramienta de CRM para mejorar el seguimiento de leads y la gestión de relaciones con los clientes. La herramienta propuesta tiene características que nuestro sistema actual no posee.',
    requester: users.charlie,
    createdAt: '2023-08-10T09:05:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/crm-comparison'],
    comments: [],
    items: [
        { accountId: '1504', name: 'Equipo de Cómputo y Software', quantity: 1, total: 3500 }
    ],
  },
  {
    id: 'REQ-004',
    area: 'Dirección de Recursos Humanos',
    amount: 8000,
    currency: 'USD',
    justification: 'Presupuesto para el evento anual de team-building. Esto es crucial para la moral y para fomentar la colaboración entre departamentos. Los fondos cubrirán el lugar, las actividades y el catering.',
    requester: users.alice,
    createdAt: '2023-08-12T16:45:00Z',
    status: 'Rejected',
    supportingDocumentationUrls: ['https://example.com/event-proposal'],
    comments: [
      { user: users.diana, text: 'El monto es demasiado alto para el trimestre actual. Por favor, vuelva a enviar con un presupuesto revisado.', createdAt: '2023-08-13T11:00:00Z' },
    ],
    items: [],
  },
  {
    id: 'REQ-005',
    area: 'Dirección de Comunicaciones',
    amount: 2500,
    currency: 'USD',
    justification: 'Patrocinio de una conferencia tecnológica local. Esta es una gran oportunidad para la visibilidad de la marca y para hacer networking dentro de la industria.',
    requester: users.alice,
    createdAt: '2023-08-15T14:00:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/sponsorship-package'],
    comments: [],
    items: [
        { accountId: '5102', name: 'Publicidad y Propaganda', quantity: 1, total: 2500 }
    ]
  },
];

export const historicalData: { [key: string]: HistoricalData[] } = {
  'Dirección de Comunicaciones': [
    { month: 'Jan', requested: 10000, approved: 8000 },
    { month: 'Feb', requested: 12000, approved: 12000 },
    { month: 'Mar', requested: 9000, approved: 7000 },
    { month: 'Apr', requested: 15000, approved: 13000 },
    { month: 'May', requested: 11000, approved: 11000 },
    { month: 'Jun', requested: 13000, approved: 10000 },
  ],
  'Dirección de Tecnología de la Información y Comunicaciones': [
    { month: 'Jan', requested: 20000, approved: 20000 },
    { month: 'Feb', requested: 25000, approved: 22000 },
    { month: 'Mar', requested: 18000, approved: 18000 },
    { month: 'Apr', requested: 30000, approved: 28000 },
    { month: 'May', requested: 22000, approved: 22000 },
    { month: 'Jun', requested: 28000, approved: 25000 },
  ],
  'Viceministerio de Industrias Culturales': [
    { month: 'Jan', requested: 8000, approved: 8000 },
    { month: 'Feb', requested: 7000, approved: 6000 },
    { month: 'Mar', requested: 10000, approved: 10000 },
    { month: 'Apr', requested: 9000, approved: 9000 },
    { month: 'May', requested: 11000, approved: 10000 },
    { month: 'Jun', requested: 8500, approved: 8500 },
  ],
  'Dirección de Recursos Humanos': [
    { month: 'Jan', requested: 5000, approved: 5000 },
    { month: 'Feb', requested: 6000, approved: 5000 },
    { month: 'Mar', requested: 4000, approved: 4000 },
    { month: 'Apr', requested: 7000, approved: 6000 },
    { month: 'May', requested: 5500, approved: 5500 },
    { month: 'Jun', requested: 9000, approved: 0 },
  ],
  // Adding default empty data for other areas
  'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)': [],
  'Comisión Nacional Dominicana para la UNESCO': [],
  'Dirección Administrativa': [],
  'Dirección de Cultura Dominicana en el Exterior': [],
  'Dirección de Planificación y Desarrollo': [],
  'Dirección de Revisión y Fiscalización': [],
  'Dirección Jurídica': [],
  'Gobernación Plaza de la Cultura': [],
  'Oficina de Acceso a la Información': [],
  'Viceministerio de Creatividad y Formación Artística': [],
  'Viceministerio de Desarrollo e Investigación Cultural': [],
  'Viceministerio de Identidad Cultural y Ciudadanía': [],
  'Viceministerio de Patrimonio Cultural': [],
  'Viceministerio para la Descentralización y Coordinación Territorial': [],
};

// Simulate a database
let db = {
  requests,
  historicalData,
  projects
};

export const getRequests = () => {
  return db.requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getRequestById = (id: string) => {
  return db.requests.find(req => req.id === id);
};

export const getProjectsByArea = (area: Area) => {
  return db.projects.filter(p => p.area === area);
}

export const addRequest = (request: Omit<BudgetRequest, 'id' | 'createdAt' | 'status' | 'comments' | 'requester'>) => {
  const newRequest: BudgetRequest = {
    ...request,
    id: `REQ-${String(db.requests.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    status: 'Pending',
    comments: [],
    requester: users.diana, // Assume current user is Diana
  };
  db.requests.unshift(newRequest);
  return newRequest;
};

export const updateRequestStatus = (id: string, status: 'Approved' | 'Rejected', comment: string, assignedAmount?: number) => {
  const request = db.requests.find(req => req.id === id);
  if (request && request.status === 'Pending') { // Only allow changes if pending
    request.status = status;
    if (status === 'Approved') {
        request.assignedAmount = assignedAmount ?? request.amount;
    } else {
        delete request.assignedAmount;
    }
    if (comment) {
        request.comments.push({
          user: users.diana, // Assume current user is Diana
          text: comment,
          createdAt: new Date().toISOString(),
        });
    }
    return request;
  }
  return null;
};
