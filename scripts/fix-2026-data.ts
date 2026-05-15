import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, doc, writeBatch, getDocs } from 'firebase/firestore';
import type { Project, SubProduct } from '@/lib/types';
import * as fs from 'fs';

const inputPath = 'C:/tmp/processed_poa_2026.json';

async function fix2026Data() {
    console.log('Reading 2026 projects data...');
    const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
    
    // Valid areas from types.ts
    const validAreas = [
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
      'Viceministerio para la Descentralización y Coordinación Territorial'
    ];

    function mapArea(area) {
      if (!area || area === 'N/A') return 'Dirección de Planificación y Desarrollo';
      const found = validAreas.find(a => a.toLowerCase() === area.toLowerCase());
      if (found) return found;
      if (area.includes('Financiera')) return 'Dirección Administrativa';
      if (area.includes('Dirección de Cultura Dominicanos en el Exterior')) return 'Dirección de Cultura Dominicana en el Exterior';
      return 'Dirección de Planificación y Desarrollo';
    }

    // Step 1: DELETE ALL 2026 DATA
    console.log('Cleaning up existing 2026 data...');
    let batch = writeBatch(db);
    let opCount = 0;
    
    const projSnap = await getDocs(collection(db, 'projects'));
    projSnap.forEach(d => {
        if (d.id.includes('-2026')) {
            batch.delete(doc(db, 'projects', d.id));
            opCount++;
        }
    });

    const spSnap = await getDocs(collection(db, 'subproducts'));
    spSnap.forEach(d => {
        if (d.id.includes('-2026') || d.data().projectId?.includes('-2026')) {
            batch.delete(doc(db, 'subproducts', d.id));
            opCount++;
        }
    });
    
    // If over 500 ops in batch, we'd need multiple batches, but there are ~170+350=520 total, let's keep it safe.
    if (opCount > 0) {
        if (opCount <= 500) {
            await batch.commit();
        } else {
            console.log('WARNING: more than 500 docs to delete. Needs chunking. Just fetching all then deleting in loop...');
            const p2 = await getDocs(collection(db, 'projects'));
            const s2 = await getDocs(collection(db, 'subproducts'));
            let chunksBatch = writeBatch(db);
            let chunksCount = 0;
            
            for (let d of p2.docs) {
                if (d.id.includes('-2026')) {
                    chunksBatch.delete(d.ref); chunksCount++;
                    if (chunksCount === 500) { await chunksBatch.commit(); chunksBatch = writeBatch(db); chunksCount = 0; }
                }
            }
            for (let d of s2.docs) {
                if (d.id.includes('-2026') || d.data().projectId?.includes('-2026')) {
                    chunksBatch.delete(d.ref); chunksCount++;
                    if (chunksCount === 500) { await chunksBatch.commit(); chunksBatch = writeBatch(db); chunksCount = 0; }
                }
            }
            if (chunksCount > 0) await chunksBatch.commit();
        }
    }
    console.log('Cleanup done!');

    // Step 2: PREPARE NEW DATA
    console.log('Preparing new 2026 seeded data properly (separate subproducts)...');
    
    const newProjects: Project[] = [];
    const newSubProducts: SubProduct[] = [];

    data.forEach((p, i) => {
      const pId = `PROJ-2026-${String(i+1).padStart(3, '0')}`;
      const area = mapArea(p.area);
      
      const proj: Omit<Project, 'id' | 'subProducts'> & {id: string} = {
        id: pId,
        name: p.name,
        area: area,
        year: 2026,
        assignedAmount: p.assignedAmount,
        strategicAxis: p.strategicAxis,
        strategicObjective: p.strategicObjective,
        igpProduct: p.igpProduct,
        budgetProgram: p.budgetProgram
      };

      newProjects.push(proj);

      p.subProducts.forEach((sp, j) => {
          const spId = `SP-2026-${String(i+1).padStart(3, '0')}-${String(j+1).padStart(2, '0')}`;
          newSubProducts.push({
              id: spId,
              projectId: pId,
              name: sp.name,
              annualGoal: sp.annualGoal,
              unitOfMeasure: sp.unitOfMeasure
          });
      });
    });

    // Step 3: COMMIT NEW DATA (chunks style)
    let insertBatch = writeBatch(db);
    let insertCount = 0;

    for (const proj of newProjects) {
        insertBatch.set(doc(db, 'projects', proj.id), proj);
        insertCount++;
        if (insertCount === 500) { await insertBatch.commit(); insertBatch = writeBatch(db); insertCount = 0; }
    }
    for (const sp of newSubProducts) {
        // Exclude the generated 'id' from the object going into Firestore
        const { id, ...spData } = sp; 
        insertBatch.set(doc(db, 'subproducts', id), spData);
        insertCount++;
        if (insertCount === 500) { await insertBatch.commit(); insertBatch = writeBatch(db); insertCount = 0; }
    }
    if (insertCount > 0) await insertBatch.commit();

    console.log(`✅ Loaded ${newProjects.length} Projects and ${newSubProducts.length} SubProducts!`);
}

fix2026Data();
