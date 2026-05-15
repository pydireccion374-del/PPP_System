import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

async function check() {
    const docRef = doc(db, 'projects', 'PROJ-2026-001');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        const project = docSnap.data();
        console.log('Project:', project.name);
        project.subProducts.forEach((sp: any) => console.log(' - ' + sp.name));
    } else {
        console.log('No such document!');
    }
}
check();
