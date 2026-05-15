import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

async function check() {
    const docRef = doc(db, 'projects', 'PROJ-2026-001');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        const project = docSnap.data();
        console.log('Project in PROJ-2026-001:', project.name);
        project.subProducts?.forEach((sp: any) => console.log('  - ' + sp.name));
    }
}
check();
