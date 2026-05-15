import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { Project } from '@/lib/types';
import * as fs from 'fs';

const inputPath = 'C:/tmp/processed_poa_2026.json';

async function seedProjects2026() {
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

    const projects2026: Project[] = data.map((p, i) => {
      const area = mapArea(p.area);
      const subProducts = p.subProducts.map((sp, j) => ({
        id: `SP-2026-${String(i+1).padStart(3, '0')}-${String(j+1).padStart(2, '0')}`,
        projectId: `PROJ-2026-${String(i+1).padStart(3, '0')}`,
        name: sp.name,
        annualGoal: sp.annualGoal,
        unitOfMeasure: sp.unitOfMeasure
      }));

      return {
        id: `PROJ-2026-${String(i+1).padStart(3, '0')}`,
        name: p.name,
        area: area,
        year: 2026,
        assignedAmount: p.assignedAmount,
        strategicAxis: p.strategicAxis,
        strategicObjective: p.strategicObjective,
        igpProduct: p.igpProduct,
        budgetProgram: p.budgetProgram,
        subProducts: subProducts
      };
    });

    console.log('Starting to seed 2026 projects...');
    const batch = writeBatch(db);
    const projectsCollection = collection(db, 'projects');

    projects2026.forEach((project) => {
        const projectRef = doc(projectsCollection, project.id);
        batch.set(projectRef, project);
    });
    
    console.log(`${projects2026.length} projects prepared for batch.`);

    try {
        await batch.commit();
        console.log('-------------------------------------------');
        console.log('✅ 2026 Projects seeded successfully!');
        console.log('-------------------------------------------');
    } catch (error) {
        console.error('Error seeding projects:', error);
    }
}

seedProjects2026();
