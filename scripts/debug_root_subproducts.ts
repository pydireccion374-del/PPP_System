import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

async function check() {
    const subProductsCollection = collection(db, 'subproducts');
    const snapshot = await getDocs(subProductsCollection);
    console.log(`There are ${snapshot.size} subproducts in the root collection.`);
    snapshot.forEach(doc => {
        if (doc.data().projectId === 'PROJ-2026-001' || doc.data().name.includes('18.1.1')) {
            console.log(doc.id, doc.data());
        }
    });

}
check();
