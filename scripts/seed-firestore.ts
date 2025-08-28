
import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { User, AreaDetails, BudgetRequest, Comment } from '@/lib/types';
import { projectMetadata } from './seed-projects';
import { accountingAccounts } from '@/lib/accounting-data';
import { users } from '@/lib/user-data';

// Data for users collection
export { users };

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
];

const getRandomInt = (min: number, max: number) => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getRandomDate = (start: Date, end: Date): Date => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const areaAcronyms: Record<string, string> = {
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

const createSampleRequests = (): Omit<BudgetRequest, 'id'>[] => {
    const requests: Omit<BudgetRequest, 'id'>[] = [];
    const statuses: BudgetRequest['status'][] = ['Pending', 'Approved', 'Rejected', 'En revisión', 'Modificación', 'Archived'];
    const adminUser = users.find(u => u.role === 'admin')!;

    projectMetadata.forEach((project, index) => {
        const areaDetail = areas.find(a => a.name === project.area);
        if (!areaDetail) return;
        
        const requester = users.find(u => u.email === areaDetail.managerEmail) || users[0];
        const status = statuses[getRandomInt(0, statuses.length - 1)];
        const itemsCount = getRandomInt(1, 4);
        const items = Array.from({ length: itemsCount }, () => {
            const account = accountingAccounts[getRandomInt(0, accountingAccounts.length - 1)];
            const quantity = getRandomInt(1, 10);
            const unitPrice = getRandomInt(500, 15000);
            return {
                accountId: account.id,
                name: account.name,
                detail: `Detalle para ${account.name}`,
                quantity,
                unitPrice,
                total: quantity * unitPrice,
            };
        });

        const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
        
        let approvedAmount: number | undefined;
        if (status === 'Approved') {
            approvedAmount = totalAmount * (getRandomInt(80, 100) / 100);
        }

        const comments: Comment[] = [];
        if (status === 'Rejected' || status === 'Modificación') {
            comments.push({
                user: adminUser,
                text: `Solicitud ${status.toLowerCase()} por falta de información.`,
                createdAt: getRandomDate(new Date(2023, 0, 1), new Date()).toISOString(),
            });
        }
        if (status === 'Approved') {
            comments.push({
                user: adminUser,
                text: 'Solicitud aprobada.',
                createdAt: getRandomDate(new Date(2023, 0, 1), new Date()).toISOString(),
            });
        }


        requests.push({
            area: areaDetail.name,
            proyecto: project.name,
            amount: totalAmount,
            approvedAmount,
            currency: 'DOP',
            justification: `Justificación para la solicitud del proyecto ${project.name}.`,
            requester,
            createdAt: getRandomDate(new Date(2023, 0, 1), new Date()).toISOString(),
            status,
            supportingDocumentationUrls: [],
            comments,
            items,
            offSchedule: false,
        });
    });

    return requests;
};


export const slugify = (text: string) => {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}


async function seedDatabase() {
  console.log('Starting to seed database...');
  const batch = writeBatch(db);

  // Seed users
  const usersCollection = collection(db, 'users');
  users.forEach(user => {
    const userRef = doc(usersCollection, user.email);
    batch.set(userRef, user);
  });
  console.log(`${users.length} users prepared for batch.`);

  // Seed areas
  const areasCollection = collection(db, 'areas');
  areas.forEach(area => {
    const areaId = slugify(area.name);
    const areaRef = doc(areasCollection, areaId);
    batch.set(areaRef, area);
  });
  console.log(`${areas.length} areas prepared for batch.`);
  
  // Seed requests
  const requests = createSampleRequests();
  const requestsCollection = collection(db, 'requests');
  const offScheduleRequestsCollection = collection(db, 'offScheduleRequests');
  
  const areaCounts: Record<string, number> = {};

  requests.forEach(request => {
      const acronym = areaAcronyms[request.area] || 'DPD';
      areaCounts[acronym] = (areaCounts[acronym] || 0) + 1;
      const newId = `${acronym}-${String(areaCounts[acronym]).padStart(3, '0')}`;
      
      const targetCollection = request.offSchedule ? offScheduleRequestsCollection : requestsCollection;
      const requestRef = doc(targetCollection, newId);
      
      const requestToSave = {
        ...request,
        id: newId,
        createdAt: new Date(request.createdAt)
      };

      batch.set(requestRef, requestToSave);
  });
  console.log(`${requests.length} requests prepared for batch.`);

  try {
    await batch.commit();
    console.log('-------------------------------------------');
    console.log('✅ Database seeded successfully!');
    console.log('-------------------------------------------');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seedDatabase();

    
