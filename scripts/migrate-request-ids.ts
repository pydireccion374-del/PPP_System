
import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, getDocs, writeBatch, doc, orderBy, query } from 'firebase/firestore';
import type { BudgetRequest, Area } from '@/lib/types';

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

async function migrateRequestIds() {
  console.log('Starting request ID migration...');

  const collectionsToMigrate = ['requests', 'offScheduleRequests'];

  for (const collectionName of collectionsToMigrate) {
    console.log(`\nProcessing collection: ${collectionName}`);
    
    const requestsCollection = collection(db, collectionName);
    const q = query(requestsCollection, orderBy('createdAt', 'asc'));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.log(`No documents found in ${collectionName}. Skipping.`);
      continue;
    }

    const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BudgetRequest));
    const areaCounts: { [key: string]: number } = {};
    const batch = writeBatch(db);

    for (const req of requests) {
      // Check if ID already matches the new format
      const idPattern = /^[A-Z]{2,5}-\d{3}$/;
      if (idPattern.test(req.id)) {
          console.log(`Skipping document ${req.id} as it already has the new format.`);
          continue;
      }

      const acronym = areaAcronyms[req.area] || 'DPD';
      areaCounts[acronym] = (areaCounts[acronym] || 0) + 1;
      const newId = `${acronym}-${String(areaCounts[acronym]).padStart(3, '0')}`;
      
      console.log(`Migrating ${collectionName}/${req.id} -> ${collectionName}/${newId}`);

      const oldDocRef = doc(db, collectionName, req.id);
      const newDocRef = doc(db, collectionName, newId);

      // Create new doc with new ID
      const newData = { ...req, id: newId };
      delete (newData as any).id; // The id is the document key, not a field.
      batch.set(newDocRef, newData);

      // Delete old doc
      batch.delete(oldDocRef);
    }
    
    try {
      await batch.commit();
      console.log(`Successfully migrated ${requests.length} documents in ${collectionName}.`);
    } catch (error) {
      console.error(`Error committing batch for ${collectionName}:`, error);
    }
  }

  console.log('-------------------------------------------');
  console.log('✅ Request ID migration completed!');
  console.log('-------------------------------------------');
}

migrateRequestIds();
