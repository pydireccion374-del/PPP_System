import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, doc, writeBatch, getDocs } from 'firebase/firestore';

async function updateDbAreas() {
    console.log('Running area updates...');

    // 0. Ensure "Dirección Financiera" and "Dirección de Relaciones Internacionales" exist in areas collection
    const areasCollection = collection(db, 'areas');
    const b = writeBatch(db);
    b.set(doc(areasCollection, 'direccion-financiera'), { name: 'Dirección Financiera', managerEmail: '' });
    b.set(doc(areasCollection, 'direccion-de-relaciones-internacionales'), { name: 'Dirección de Relaciones Internacionales', managerEmail: '' });
    await b.commit();
    console.log('Added missing areas to db.');

    const projSnap = await getDocs(collection(db, 'projects'));
    let batch = writeBatch(db);
    let count = 0;

    projSnap.forEach(d => {
        const data = d.data();
        if (data.year === 2026) {
            let updated = false;

            if (data.name.startsWith('9.')) {
                data.area = 'Dirección de Tecnología de la Información y Comunicaciones';
                updated = true;
            } else if (data.name.startsWith('11.')) {
                data.area = 'Dirección Administrativa'; 
                // wait, the user said "asignarles sus areas correctas" which implies creating "Dirección Financiera"?
                // Let's create `Dirección Financiera` and `Dirección de Relaciones Internacionales` in Firestore and types.
                data.area = 'Dirección Financiera';
                updated = true;
            } else if (data.name.startsWith('16.')) {
                data.area = 'Dirección de Relaciones Internacionales';
                updated = true;
            } else if (data.name.startsWith('13.3') || data.name.startsWith('15.1')) {
                data.area = 'Oficina de Acceso a la Información';
                updated = true;
            }

            if (updated) {
                batch.update(doc(db, 'projects', d.id), { area: data.area });
                console.log(`Updated ${data.name} -> ${data.area}`);
                count++;
            }
        }
    });

    if (count > 0) {
        await batch.commit();
        console.log(`Successfully updated ${count} projects.`);
    } else {
        console.log('No projects needed updating.');
    }
}

updateDbAreas();
