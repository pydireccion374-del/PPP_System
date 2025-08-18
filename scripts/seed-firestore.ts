
import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { User, AreaDetails } from '@/lib/types';

// Data for users collection
const users: User[] = [
    { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=A', email: 'alice@example.com', role: 'user' },
    { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=B', email: 'bob@example.com', role: 'user' },
    { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=C', email: 'charlie@example.com', role: 'user' },
    { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=D', email: 'diana@example.com', role: 'user' },
    { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=E', email: 'eve@example.com', role: 'user' },
    { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=F', email: 'frank@example.com', role: 'user' },
    { name: 'Eurys Paredes', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff', email: 'eurys.paredes@cultura.gob.do', role: 'admin' },
    { name: 'Jack Black', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack.b@cultura.gob.do', role: 'user' },
];

// Data for areas collection
const areas: AreaDetails[] = [
  { name: 'Comisión de Integridad Gubernamental y Cumplimiento Normativo (CIGCN)', managerEmail: 'alice@example.com' },
  { name: 'Comisión Nacional Dominicana para la UNESCO', managerEmail: 'bob@example.com' },
  { name: 'Dirección Administrativa', managerEmail: 'charlie@example.com' },
  { name: 'Dirección de Comunicaciones', managerEmail: 'diana@example.com' },
  { name: 'Dirección de Cultura Dominicana en el Exterior', managerEmail: 'eve@example.com' },
  { name: 'Dirección de Planificación y Desarrollo', managerEmail: 'frank@example.com' },
  { name: 'Dirección de Recursos Humanos', managerEmail: 'alice@example.com' },
  { name: 'Dirección de Revisión y Fiscalización', managerEmail: 'bob@example.com' },
  { name: 'Dirección de Tecnología de la Información y Comunicaciones', managerEmail: 'charlie@example.com' },
  { name: 'Dirección Jurídica', managerEmail: 'diana@example.com' },
  { name: 'Gobernación Plaza de la Cultura', managerEmail: 'eve@example.com' },
  { name: 'Oficina de Acceso a la Información', managerEmail: 'frank@example.com' },
  { name: 'Viceministerio de Creatividad y Formación Artística', managerEmail: 'alice@example.com' },
  { name: 'Viceministerio de Desarrollo e Investigación Cultural', managerEmail: 'bob@example.com' },
  { name: 'Viceministerio de Identidad Cultural y Ciudadanía', managerEmail: 'charlie@example.com' },
  { name: 'Viceministerio de Industrias Culturales', managerEmail: 'diana@example.com' },
  { name: 'Viceministerio de Patrimonio Cultural', managerEmail: 'eve@example.com' },
  { name: 'Viceministerio para la Descentralización y Coordinación Territorial', managerEmail: 'frank@example.com' },
];


async function seedDatabase() {
  console.log('Starting to seed database...');
  const batch = writeBatch(db);

  // Seed users
  const usersCollection = collection(db, 'users');
  users.forEach(user => {
    // Use user's email as the document ID
    const userRef = doc(usersCollection, user.email);
    batch.set(userRef, user);
  });
  console.log(`${users.length} users prepared for batch.`);

  // Seed areas
  const areasCollection = collection(db, 'areas');
  areas.forEach(area => {
    const areaRef = doc(areasCollection); // Auto-generate ID for areas
    batch.set(areaRef, area);
  });
  console.log(`${areas.length} areas prepared for batch.`);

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
