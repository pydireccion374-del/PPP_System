import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

async function updateBudgets() {
    console.log('Reading budget data from producto_x_presupuesto.txt...');
    const filePath = path.join(process.cwd(), 'producto_x_presupuesto.txt');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    // Parse the file
    // Some lines might have weird encoding, but the numbers (e.g., 1.1) and budget values are ASCII
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    // Map of prefix (e.g. "1.1") to amount
    const budgetMap = new Map<string, { amount: number, originalName: string }>();
    
    // Skip header line "Producto\tPresupuesto General"
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const parts = line.split('\t');
        if (parts.length >= 2) {
            let name = parts[0].trim();
            if (name.startsWith('"') && name.endsWith('"')) {
                name = name.substring(1, name.length - 1);
            }
            
            let amountStr = parts[1].trim();
            amountStr = amountStr.replace(/"/g, '').replace(/,/g, '');
            const amount = parseFloat(amountStr);
            
            if (!isNaN(amount)) {
                // Extract prefix, e.g. "1.1 " or "1.10 "
                const prefixMatch = name.match(/^(\d+\.\d+)\s/);
                if (prefixMatch) {
                    budgetMap.set(prefixMatch[1], { amount, originalName: name });
                }
            }
        }
    }

    console.log(`Parsed ${budgetMap.size} budgets from file by prefix.`);

    console.log('Fetching projects from Firestore...');
    const projectsRef = collection(db, 'projects');
    const snapshot = await getDocs(projectsRef);
    
    console.log(`Found ${snapshot.docs.length} projects in DB.`);

    const batch = writeBatch(db);
    let updatedCount = 0;
    const missingInTxt: string[] = [];
    const missingInDb = new Set(budgetMap.keys());

    snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        let projectName = data.name as string;
        
        const prefixMatch = projectName.match(/^(\d+\.\d+)\s/);
        if (prefixMatch) {
            const prefix = prefixMatch[1];
            const budgetData = budgetMap.get(prefix);
            
            if (budgetData) {
                const projectRef = doc(db, 'projects', docSnap.id);
                batch.update(projectRef, { assignedAmount: budgetData.amount });
                updatedCount++;
                missingInDb.delete(prefix);
            } else {
                missingInTxt.push(projectName);
            }
        } else {
            // No prefix found in project name
            missingInTxt.push(projectName);
        }
    });

    console.log(`\nMatched and ready to update ${updatedCount} projects.`);
    
    if (missingInTxt.length > 0) {
        console.log(`\nCould not find budget for ${missingInTxt.length} projects in DB (no prefix match).`);
    }

    if (missingInDb.size > 0) {
        console.log(`\nFound ${missingInDb.size} items in txt file that don't match any DB project:`);
        missingInDb.forEach(prefix => {
            console.log(`- ${prefix}: ${budgetMap.get(prefix)?.originalName}`);
        });
    }

    // Uncomment this when ready to apply:
    try {
         await batch.commit();
         console.log('\n✅ Successfully updated budgets in Firestore!');
    } catch (error) {
         console.error('Error updating budgets:', error);
    }
}

updateBudgets();
