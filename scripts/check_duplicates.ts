import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

async function check() {
    // I noticed earlier row ID 1 can have spaces at the end in the JSON.
    const q = query(collection(db, 'projects'), where('name', '==', '1.1 XXVIII Feria Internacional del Libro 2026'));
    const querySnapshot = await getDocs(q);
    console.log('Count:', querySnapshot.size);
    querySnapshot.forEach((doc) => {
        console.log(doc.id, '=>', doc.data().subProducts?.length);
    });
}
check();
