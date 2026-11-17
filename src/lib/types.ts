

export type Area =
  | 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)'
  | 'Comisión Nacional Dominicana para la UNESCO'
  | 'Dirección Administrativa'
  | 'Dirección de Comunicaciones'
  | 'Dirección de Cultura Dominicana en el Exterior'
  | 'Dirección de Planificación y Desarrollo'
  | 'Dirección de Recursos Humanos'
  | 'Dirección de Revisión y Fiscalización'
  | 'Dirección de Tecnología de la Información y Comunicaciones'
  | 'Dirección Jurídica'
  | 'Gobernación Plaza de la Cultura'
  | 'Oficina de Acceso a la Información'
  | 'Viceministerio de Creatividad y Formación Artística'
  | 'Viceministerio de Desarrollo e Investigación Cultural'
  | 'Viceministerio de Identidad Cultural y Ciudadanía'
  | 'Viceministerio de Industrias Culturales'
  | 'Viceministerio de Patrimonio Cultural'
  | 'Dirección Financiera'
  | 'Dirección de Relaciones Internacionales'
  | 'Viceministerio para la Descentralización y Coordinación Territorial';

export type BudgetRequest = {
  id: string;
  area: Area;
  proyecto?: string;
  projectName?: string;
  poaProduct?: string;
  amount: number;
  approvedAmount?: number;
  currency: 'DOP';
  justification: string;
  antecedentes?: string;
  vinculacionPPP?: string;
  objetivos?: string;
  general?: string;
  especificos?: string;
  actividades?: string;
  modeloIntervencion?: string;
  alcance?: string;
  responsable?: string;
  supervisor?: string;
  areasInvolucradas?: string;
  requester: User;
  createdAt: string;
  startDate?: string;
  endDate?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'En revisión' | 'Modificación' | 'Archived';
  supportingDocumentationUrls: string[];
  comments: Comment[];
  items: BudgetItem[];
  milestones?: MilestoneItem[];
  offSchedule?: boolean;
};

export type User = {
  name: string;
  avatarUrl: string;
  email: string;
  role: 'admin' | 'user';
};

export type Comment = {
  user: User;
  text: string;
  createdAt: string;
};

export type HistoricalData = {
  month: string;
  approved: number;
  requested: number;
};

export type AreaDetails = {
  id: string;
  name: Area;
  managerEmail: string;
};

export type BudgetItem = {
  accountId?: string;
  name: string;
  detail?: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type MilestoneItem = {
    activity: string;
    startDate: string;
    endDate: string;
};

export type AccountingAccount = {
    id: string;
    name: string;
}

export type SubProduct = {
  id: string;
  projectId: string;
  name: string;
  annualGoal?: number;
  unitOfMeasure?: string;
  projectName?: string;
  budgetItems?: BudgetItem[];
};

export type Project = {
  id: string;
  name: string;
  area: Area;
  year?: number;
  assignedAmount?: number;
  strategicAxis?: string;
  strategicObjective?: string;
  igpProduct?: string;
  budgetProgram?: string;
  subProducts?: SubProduct[];
};

export type EditRequestData = Omit<BudgetRequest, 'id' | 'createdAt' | 'comments' | 'requester' | 'currency'> & {
  status?: 'En revisión' | 'Archived';
};

export type QuarterlyData = {
    programmed: number;
    executed: number;
    status: 'Completado' | 'Meta Cumplida' | 'En Ejecución' | 'Planificado' | 'Retrasado' | 'Sin Ejecución' | 'Cancelado' | 'Pospuesto' | 'No Reportado';
    observation?: string;
    evidenceUrl?: string;
};

export type PoaMonitoringData = {
    id: string;
    projectId: string;
    subProductId: string;
    year: number;
    quarters: {
        '1': QuarterlyData;
        '2': QuarterlyData;
        '3': QuarterlyData;
        '4': QuarterlyData;
    };
};

export type AreaComplianceData = {
    totalProgrammed: number;
    totalExecutedNonProgrammed: number;
    totalGoals: number;
    highComplianceCount: number;
    mediumComplianceCount: number;
    lowComplianceCount: number;
    highComplianceProgrammed: number;
    highComplianceNonProgrammed: number;
    mediumComplianceProgrammed: number;
    lowComplianceProgrammed: number;
    highCompliancePercentage: number;
    mediumCompliancePercentage: number;
    lowCompliancePercentage: number;
    areaNames: string[];
};

export type QuarterData = {
    totalProgrammedGoals: number;
    extraExecutedGoals: number;
    totalProjects: number;
    completedProjectsCount: number;
    inProgressProjectsCount: number;
    positiveProgressProjects: string[];
    allGoalsInQuarter: number;
    quarter: '1' | '2' | '3' | '4' | 'annual';
    year: number;
    mission: AreaComplianceData;
    transversal: AreaComplianceData;
    monitoringData: Record<string, PoaMonitoringData['quarters']>;
};
