import type { BudgetRequest, HistoricalData, User, Area, AreaDetails } from '@/lib/types';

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

export const requests: BudgetRequest[] = [
  {
    id: 'REQ-001',
    area: 'Dirección de Comunicaciones',
    amount: 5000,
    assignedAmount: 5000,
    currency: 'USD',
    justification: 'Q3 Social Media Campaign targeting new demographics. The budget covers ad spend, content creation, and influencer collaborations. We expect a 20% increase in engagement and 10% in lead generation.',
    requester: users.alice,
    createdAt: '2023-08-01T10:00:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/campaign-brief', 'https://example.com/market-analysis'],
    comments: [
      { user: users.diana, text: 'Looks good, approved.', createdAt: '2023-08-02T14:30:00Z' },
    ],
    items: [
        { name: 'Ad Spend', quantity: 1, total: 3000 },
        { name: 'Content Creation', quantity: 1, total: 2000 },
    ]
  },
  {
    id: 'REQ-002',
    area: 'Dirección de Tecnología de la Información y Comunicaciones',
    amount: 12000,
    assignedAmount: 11000,
    currency: 'USD',
    justification: 'New testing hardware for the QA team. Our current equipment is outdated and causing bottlenecks in the release cycle. This investment will speed up testing by 30%.',
    requester: users.bob,
    createdAt: '2023-08-05T11:20:00Z',
    status: 'Approved',
    supportingDocumentationUrls: ['https://example.com/hardware-quote-1', 'https://example.com/performance-report'],
    comments: [
        { user: users.diana, text: 'Approved with a slight reduction.', createdAt: '2023-08-06T10:00:00Z' }
    ],
    items: [
        { name: 'Testing Server', quantity: 2, total: 8000 },
        { name: 'Automation Software', quantity: 1, total: 4000 },
    ]
  },
  {
    id: 'REQ-003',
    area: 'Viceministerio de Industrias Culturales',
    amount: 3500,
    currency: 'USD',
    justification: 'Team subscription for a new CRM tool to improve lead tracking and client relationship management. The proposed tool has features our current system lacks.',
    requester: users.charlie,
    createdAt: '2023-08-10T09:05:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/crm-comparison'],
    comments: [],
    items: [
        { name: 'CRM Subscription (Annual)', quantity: 1, total: 3500 }
    ],
  },
  {
    id: 'REQ-004',
    area: 'Dirección de Recursos Humanos',
    amount: 8000,
    currency: 'USD',
    justification: 'Budget for the annual team-building event. This is crucial for morale and fostering cross-departmental collaboration. The funds will cover venue, activities, and catering.',
    requester: users.alice,
    createdAt: '2023-08-12T16:45:00Z',
    status: 'Rejected',
    supportingDocumentationUrls: ['https://example.com/event-proposal'],
    comments: [
      { user: users.diana, text: 'The amount is too high for the current quarter. Please resubmit with a revised budget.', createdAt: '2023-08-13T11:00:00Z' },
    ],
    items: [],
  },
  {
    id: 'REQ-005',
    area: 'Dirección de Comunicaciones',
    amount: 2500,
    currency: 'USD',
    justification: 'Sponsorship of a local tech conference. This is a great opportunity for brand visibility and networking within the industry.',
    requester: users.alice,
    createdAt: '2023-08-15T14:00:00Z',
    status: 'Pending',
    supportingDocumentationUrls: ['https://example.com/sponsorship-package'],
    comments: [],
    items: [
        { name: 'Sponsorship Fee', quantity: 1, total: 2500 }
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
};

// Simulate a database
let db = {
  requests,
  historicalData,
};

export const getRequests = () => {
  return db.requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getRequestById = (id: string) => {
  return db.requests.find(req => req.id === id);
};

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
