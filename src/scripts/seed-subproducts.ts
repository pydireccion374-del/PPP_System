
import { config } from 'dotenv';
config();

import * as fs from 'fs';
import * as path from 'path';
import { db } from '@/lib/firebase';
import { collection, doc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import type { SubProduct, Project } from '@/lib/types';

async function seedSubProducts() {
  console.log('Starting to seed sub-products from pro.txt...');
  
  // 1. Fetch all existing projects to map names to IDs
  const projectsCollection = collection(db, 'projects');
  const projectsSnapshot = await getDocs(projectsCollection);
  const projectMap = new Map<string, string>();
  projectsSnapshot.forEach(doc => {
      const project = doc.data() as Project;
      projectMap.set(project.name, doc.id);
  });

  // 2. Read and parse pro.txt
  const proTxtPath = path.join(process.cwd(), 'pro.txt');
  if (!fs.existsSync(proTxtPath)) {
      console.error('pro.txt not found. Please make sure the file exists in the root directory.');
      return;
  }
  const proTxtContent = fs.readFileSync(proTxtPath, 'utf-8');
  const lines = proTxtContent.split('\n').slice(1); // Skip header

  const subProductsToSeed: Omit<SubProduct, 'id'>[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const [producto, subproducto, unidadMedida, metaAnualStr] = line.split('\t').map(s => s.trim());
    
    const projectId = projectMap.get(producto);

    if (!projectId) {
        console.warn(`Warning: Project "${producto}" not found. Skipping sub-product "${subproducto}".`);
        continue;
    }
    
    const metaAnual = metaAnualStr ? parseFloat(metaAnualStr) : undefined;
    if (metaAnualStr && isNaN(metaAnual)) {
        console.warn(`Warning: Invalid annual goal "${metaAnualStr}" for sub-product "${subproducto}". Skipping annual goal.`);
    }

    const subProduct: Omit<SubProduct, 'id'> = {
        projectId: projectId,
        name: subproducto || 'N/A',
        unitOfMeasure: unidadMedida || 'N/A',
        annualGoal: !isNaN(metaAnual!) ? metaAnual : undefined,
        igpProduct: 'N/A', // Not in pro.txt
        budgetProgram: 'N/A', // Not in pro.txt
    };
    
    // Avoid adding empty subproducts if all fields are N/A or empty
    if (subProduct.name !== 'N/A' || subProduct.unitOfMeasure !== 'N/A' || subProduct.annualGoal !== undefined) {
        subProductsToSeed.push(subProduct);
    }
  }

  if (subProductsToSeed.length === 0) {
      console.log('No valid sub-products found in pro.txt to seed.');
      return;
  }

  // 3. Batch write sub-products to a new collection
  const batch = writeBatch(db);
  const subProductsCollection = collection(db, 'subproducts');
  
  subProductsToSeed.forEach(sp => {
      const subProductRef = doc(subProductsCollection); // Auto-generate ID
      batch.set(subProductRef, sp);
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
