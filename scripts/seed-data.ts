
import type { User, AreaDetails, Project, BudgetItem, MilestoneItem } from '@/lib/types';

export const users: User[] = [
  { name: 'Admin User', email: 'eurys.paredes@cultura.gob.do', role: 'admin', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff' },
  { name: 'Alice Smith', email: 'alice@example.com', role: 'user', avatarUrl: 'https://ui-avatars.com/api/?name=Alice+Smith' },
  { name: 'Bob Johnson', email: 'bob@example.com', role: 'user', avatarUrl: 'https://ui-avatars.com/api/?name=Bob+Johnson' },
  // ... (could add more)
];

export const areas: Omit<AreaDetails, 'id'>[] = [
  { name: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', managerEmail: 'alice@example.com' },
  { name: 'Comisión Nacional Dominicana para la UNESCO', managerEmail: 'bob@example.com' },
  { name: 'Dirección Administrativa', managerEmail: 'charlie@example.com' },
  { name: 'Dirección de Comunicaciones', managerEmail: 'diana@example.com' },
  { name: 'Dirección de Cultura Dominicana en el Exterior', managerEmail: 'eve@example.com' },
  { name: 'Dirección de Planificación y Desarrollo', managerEmail: 'frank@example.com' },
  { name: 'Dirección de Recursos Humanos', managerEmail: 'grace@example.com' },
  { name: 'Dirección de Revisión y Fiscalización', managerEmail: 'henry@example.com' },
  { name: 'Dirección de Tecnología de la Información y Comunicaciones', managerEmail: 'ivy@example.com' },
  { name: 'Dirección Jurídica', managerEmail: 'jack@example.com' },
  { name: 'Gobernación Plaza de la Cultura', managerEmail: 'karen@example.com' },
  { name: 'Oficina de Acceso a la Información', managerEmail: 'leo@example.com' },
  { name: 'Viceministerio de Creatividad y Formación Artística', managerEmail: 'mona@example.com' },
  { name: 'Viceministerio de Desarrollo e Investigación Cultural', managerEmail: 'nate@example.com' },
  { name: 'Viceministerio de Identidad Cultural y Ciudadanía', managerEmail: 'olivia@example.com' },
  { name: 'Viceministerio de Industrias Culturales', managerEmail: 'paola.carter@example.com' },
  { name: 'Viceministerio de Patrimonio Cultural', managerEmail: 'jack.b@cultura.gob.do' },
  { name: 'Viceministerio para la Descentralización y Coordinación Territorial', managerEmail: 'eurys.paredes@cultura.gob.do' },
  { name: 'Dirección Financiera', managerEmail: 'financiera@example.com' },
  { name: 'Dirección de Relaciones Internacionales', managerEmail: 'internacional@example.com' },
];

export const areaAcronyms: Record<string, string> = {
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
