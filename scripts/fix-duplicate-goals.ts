import { config } from 'dotenv';
config();
import { db } from '@/lib/firebase';
import { collection, query, getDocs, doc, writeBatch } from 'firebase/firestore';

async function fixDuplicateGoals() {
    console.log('Fetching 2026 subproducts...');
    const sn = await getDocs(collection(db, 'subproducts'));
    
    // Group by projectId
    const byProject: Record<string, any[]> = {};
    sn.forEach(d => {
        const id = d.id;
        if (id.includes('-2026')) {
            const data = d.data();
            const pId = data.projectId;
            if (!byProject[pId]) byProject[pId] = [];
            byProject[pId].push({ id, ...data });
        }
    });

    let batch = writeBatch(db);
    let count = 0;

    for (const [pId, subs] of Object.entries(byProject)) {
        // Sort by ID to keep the first one (e.g. SP-2026-001-01)
        subs.sort((a, b) => a.id.localeCompare(b.id));

        // Let's see if they all have the EXACT same annualGoal > 0
        const firstGoal = subs[0].annualGoal;
        if (firstGoal > 0 && subs.length > 1) {
            // Check if others have the same goal
            const allSame = subs.every(s => s.annualGoal === firstGoal);
            if (allSame) {
                // If they all have the same goal, set the others to 0 so they show as N/A
                for (let i = 1; i < subs.length; i++) {
                    const spDoc = doc(db, 'subproducts', subs[i].id);
                    batch.update(spDoc, { annualGoal: 0 });
                    count++;
                    
                    if (count === 500) {
                        await batch.commit();
                        batch = writeBatch(db);
                        count = 0;
                    }
                }
            }
        }
    }

    if (count > 0) {
        await batch.commit();
    }
    console.log(`✅ Fixed! Zeroed out duplicate annual goals for ${count} subproducts.`);
}

fixDuplicateGoals().catch(console.error);
