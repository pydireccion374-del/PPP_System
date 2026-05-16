import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

async function updateIGPAndActivity() {
    console.log('Reading IGP and Activity data from producto_IGP_ACTIVIDAD.txt...');
    const filePath = path.join(process.cwd(), 'producto_IGP_ACTIVIDAD.txt');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    const dataMap = new Map<string, { igpProduct: string, budgetProgram: string, originalName: string }>();
    
    // There doesn't seem to be a specific header line in this preview, or it might be at the top
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const parts = line.split('\t');
        if (parts.length >= 3) {
            let name = parts[0].trim();
            if (name.startsWith('"') && name.endsWith('"')) {
                name = name.substring(1, name.length - 1);
            }
            
            let igpProduct = parts[1].trim();
            // remove surrounding quotes if any
            if (igpProduct.startsWith('"') && igpProduct.endsWith('"')) {
                igpProduct = igpProduct.substring(1, igpProduct.length - 1);
            }

            let budgetProgram = parts[2].trim();
             if (budgetProgram.startsWith('"') && budgetProgram.endsWith('"')) {
                budgetProgram = budgetProgram.substring(1, budgetProgram.length - 1);
            }
            
            const prefixMatch = name.match(/^(\d+\.\d+a?)\s/); // added 'a?' just in case there are alphanumeric suffixes like 10.2a
            let prefix = '';

            if (prefixMatch) {
                 prefix = prefixMatch[1];
            } else {
                 const alternativeMatch = name.match(/^(\d+\.\d+)/);
                 if (alternativeMatch) prefix = alternativeMatch[1];
            }

            if (prefix) {
                // Remove some garbled chars introduced by encoding if needed, or keeping it raw is fine too
                // For instance, "Pblico" -> we just save the string as is in the file.
                dataMap.set(prefix, { igpProduct, budgetProgram, originalName: name });
            }
        }
    }

    console.log(`Parsed ${dataMap.size} records from file by prefix.`);

    console.log('Fetching projects from Firestore...');
    const projectsRef = collection(db, 'projects');
    const snapshot = await getDocs(projectsRef);
    
    console.log(`Found ${snapshot.docs.length} projects in DB.`);

    const batch = writeBatch(db);
    let updatedCount = 0;
    const missingInTxt: string[] = [];
    const missingInDb = new Set(dataMap.keys());

    snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        let projectName = data.name as string;
        
        // Find prefix
        let prefix = null;
        const prefixMatch = projectName.match(/^(\d+\.\d+)\s/);
        if (prefixMatch) {
            prefix = prefixMatch[1];
        } else {
            const alternativeMatch = projectName.match(/^(\d+\.\d+)/);
            if (alternativeMatch) prefix = alternativeMatch[1];
        }

        if (prefix) {
            const rowData = dataMap.get(prefix);
            
            if (rowData) {
                const projectRef = doc(db, 'projects', docSnap.id);
                batch.update(projectRef, { 
                    igpProduct: rowData.igpProduct,
                    budgetProgram: rowData.budgetProgram
                });
                updatedCount++;
                missingInDb.delete(prefix);
            } else {
                missingInTxt.push(projectName);
            }
        } else {
            missingInTxt.push(projectName);
        }
    });

    console.log(`\nMatched and ready to update ${updatedCount} projects.`);
    
    if (missingInTxt.length > 0) {
        console.log(`\nCould not find records for ${missingInTxt.length} projects in DB (no prefix match).`);
    }

    // if (missingInDb.size > 0) {
    //     console.log(`\nFound ${missingInDb.size} items in txt file that don't match any DB project:`);
    //     missingInDb.forEach(prefix => {
    //         console.log(`- ${prefix}: ${dataMap.get(prefix)?.originalName}`);
    //     });
    // }

    try {
         await batch.commit();
         console.log('\n✅ Successfully updated IGP Product and Budget Program in Firestore!');
    } catch (error) {
         console.error('Error updating Firestore:', error);
    }
}

updateIGPAndActivity();
