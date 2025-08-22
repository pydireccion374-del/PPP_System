
import { config } from 'dotenv';
config();

import * as fs from 'fs';
import * as path from 'path';
import { db } from '@/lib/firebase';
import { collection, doc, writeBatch, getDocs } from 'firebase/firestore';
import type { SubProduct, Project } from '@/lib/types';

async function seedSubProducts() {
  console.log('Starting to seed sub-products from pro.txt...');
  
  const projectsCollection = collection(db, 'projects');
  const projectsSnapshot = await getDocs(projectsCollection);
  const projectMap = new Map<string, string>();
  projectsSnapshot.forEach(doc => {
      const project = doc.data() as Project;
      projectMap.set(project.name, doc.id);
  });

  const proTxtPath = path.join(process.cwd(), 'pro.txt');
  if (!fs.existsSync(proTxtPath)) {
      console.error('pro.txt not found. Please make sure the file exists in the root directory.');
      return;
  }
  const proTxtContent = fs.readFileSync(proTxtPath, 'utf-8');
  const lines = proTxtContent.split('\n').slice(1);

  const subProductsToSeed: Omit<SubProduct, 'id'>[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const [producto, subproducto, unidadMedida, metaAnualStr] = line.split('\t').map(s => s.trim());

    const projectId = projectMap.get(producto);

    if (!projectId) {
        console.warn(`Warning: Project "${producto}" not found. Skipping sub-product "${subproducto}".`);
        continue;
    }
    
    // Always treat the line as a valid subproduct to be created.
    const metaAnual = metaAnualStr ? parseFloat(metaAnualStr.replace(/,/g, '')) : NaN;

    const subProductData: Partial<SubProduct> = {
        projectId: projectId,
        name: subproducto || 'N/A',
        unitOfMeasure: unidadMedida || 'N/A',
    };

    if (!isNaN(metaAnual)) {
        subProductData.annualGoal = metaAnual;
    }
    
    subProductsToSeed.push(subProductData as Omit<SubProduct, 'id'>);
  }

  if (subProductsToSeed.length === 0) {
      console.log('No valid sub-products found in pro.txt to seed.');
      return;
  }

  const batch = writeBatch(db);
  const subProductsCollection = collection(db, 'subproducts');
  let subProductCounter = 1;

  subProductsToSeed.forEach(sp => {
      const subProductId = `SUBP-${String(subProductCounter).padStart(3, '0')}`;
      const subProductRef = doc(subProductsCollection, subProductId);
      batch.set(subProductRef, sp);
      subProductCounter++;
  });

  console.log(`${subProductsToSeed.length} sub-products prepared for batch.`);

  try {
    await batch.commit();
    console.log('-------------------------------------------');
    console.log('✅ Sub-products seeded successfully from pro.txt!');
    console.log('-------------------------------------------');
  } catch (error) {
    console.error('Error seeding sub-products:', error);
  }
}

seedSubProducts();
