import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function check() {
    const subProductsCollection = collection(db, 'subproducts');
    const snapshot = await getDocs(subProductsCollection);
    
    console.log('--- Subproducts for PROJ-2026-001 ---');
    snapshot.forEach(doc => {
        if (doc.data().projectId === 'PROJ-2026-001') {
            console.log(doc.id, doc.data().name.substring(0, 30));
        }
    });

    console.log('--- Where is 18.1.1 mapped? ---');
    snapshot.forEach(doc => {
        if (doc.data().name?.includes('18.1.1')) {
            console.log(doc.id, 'belongs to', doc.data().projectId);
        }
    });
}
check();
