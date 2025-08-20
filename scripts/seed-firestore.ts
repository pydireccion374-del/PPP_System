
import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { User, AreaDetails } from '@/lib/types';

// Data for users collection
export const users: User[] = [
    { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=A', email: 'alice@example.com', role: 'user' },
    { name: 'Bob Williams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=B', email: 'bob@example.com', role: 'user' },
    { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=C', email: 'charlie@example.com', role: 'user' },
    { name: 'Diana Prince', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=D', email: 'diana@example.com', role: 'user' },
    { name: 'Eve Adams', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=E', email: 'eve@example.com', role: 'user' },
    { name: 'Frank Miller', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=F', email: 'frank@example.com', role: 'user' },
    { name: 'Grace Lee', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=G', email: 'grace@example.com', role: 'user' },
    { name: 'Henry Scott', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=H', email: 'henry@example.com', role: 'user' },
    { name: 'Ivy Green', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=I', email: 'ivy@example.com', role: 'user' },
    { name: 'Jack King', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack@example.com', role: 'user' },
    { name: 'Karen Wright', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=K', email: 'karen@example.com', role: 'user' },
    { name: 'Leo Young', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=L', email: 'leo@example.com', role: 'user' },
    { name: 'Mona Hall', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=M', email: 'mona@example.com', role: 'user' },
    { name: 'Nate Allen', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=N', email: 'nate@example.com', role: 'user' },
    { name: 'Olivia Nelson', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=O', email: 'olivia@example.com', role: 'user' },
    { name: 'Paul Carter', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=P', email: 'paul@example.com', role: 'user' },
    { name: 'Eurys Paredes', avatarUrl: 'https://ui-avatars.com/api/?name=Eurys+Paredes&background=0D8ABC&color=fff', email: 'eurys.paredes@cultura.gob.do', role: 'admin' },
    { name: 'Paola Carter', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=P', email: 'paola.carter@example.com', role: 'user' },
    { name: 'Jack Black', avatarUrl: 'https://placehold.co/100x100/667799/FFFFFF/png?text=J', email: 'jack.b@cultura.gob.do', role: 'user' },
];

// Data for areas collection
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

export const slugify = (text: string) => {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
}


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
    const areaId = slugify(area.name);
    const areaRef = doc(areasCollection, areaId); // Use slug as document ID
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
