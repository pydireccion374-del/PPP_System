import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function check() {
    const querySnapshot = await getDocs(collection(db, 'projects'));
    console.log('Total Projects in DB:', querySnapshot.size);
    const names = {};
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const n = data.name;
        if (!names[n]) names[n] = [];
        names[n].push(doc.id);
    });
    
    Object.entries(names).forEach(([name, ids]) => {
        if (ids.length > 1) {
            console.log(`Duplicate Name: [${name}] -> IDs: ${ids.join(', ')}`);
        }
    });

    // Also check for 18.1.1
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.subProducts?.some(sp => sp.name.includes('18.1.1'))) {
            console.log(`Project with 18.1.1: [${data.name}] ID: ${doc.id}`);
        }
    });
}
check();
