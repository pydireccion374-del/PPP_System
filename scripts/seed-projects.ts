
import { config } from 'dotenv';
import { db } from '@/lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { projectMetadata } from '@/lib/seed-projects-data';

export { projectMetadata };

export const slugify = (text: string) => {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

async function seedProjects() {
    console.log('Starting to seed projects...');
    const batch = writeBatch(db);
    const projectsCollection = collection(db, 'projects');

    projectMetadata.forEach((project, index) => {
        // Use a consistent, predictable ID format.
        const projectId = `PROJ-${String(index + 1).padStart(3, '0')}`;
        const projectRef = doc(projectsCollection, projectId);
        batch.set(projectRef, project);
    });
    
    console.log(`${projectMetadata.length} projects prepared for batch.`);

    try {
        await batch.commit();
        console.log('-------------------------------------------');
        console.log('✅ Projects seeded successfully!');
        console.log('-------------------------------------------');
    } catch (error) {
        console.error('Error seeding projects:', error);
    }
}

if (typeof require !== 'undefined' && require.main === module) {
    config();
    seedProjects();
}

    
    