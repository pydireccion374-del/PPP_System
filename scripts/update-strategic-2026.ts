import { config } from 'dotenv';
config();

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

async function updateStrategicData() {
    console.log('Reading Strategic data from producto_eje_objetivo.txt...');
    const filePath = path.join(process.cwd(), 'producto_eje_objetivo.txt');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    const dataMap = new Map<string, { strategicAxis: string, strategicObjective: string, originalName: string }>();
    
    // Header check
    const startIndex = lines[0].includes('Eje') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i];
        const parts = line.split('\t');
        if (parts.length >= 3) {
            let name = parts[0].trim();
            if (name.startsWith('"') && name.endsWith('"')) {
                name = name.substring(1, name.length - 1);
            }
            
            let strategicAxis = parts[1].trim();
            if (strategicAxis.startsWith('"') && strategicAxis.endsWith('"')) {
                strategicAxis = strategicAxis.substring(1, strategicAxis.length - 1);
            }

            let strategicObjective = parts[2].trim();
            if (strategicObjective.startsWith('"') && strategicObjective.endsWith('"')) {
                strategicObjective = strategicObjective.substring(1, strategicObjective.length - 1);
            }
            
            const prefixMatch = name.match(/^(\d+\.\d+a?)\s/);
            let prefix = '';

            if (prefixMatch) {
                 prefix = prefixMatch[1];
            } else {
                 const alternativeMatch = name.match(/^(\d+\.\d+)/);
                 if (alternativeMatch) prefix = alternativeMatch[1];
            }

            if (prefix) {
                dataMap.set(prefix, { strategicAxis, strategicObjective, originalName: name });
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
    const updatedProjects: string[] = [];
    const missingInTxt: string[] = [];
    const missingInDb = new Set(dataMap.keys());

    snapshot.docs.forEach(docSnap => {
        const data = docSnap.data();
        let projectName = data.name as string;
        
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
                    strategicAxis: rowData.strategicAxis,
                    strategicObjective: rowData.strategicObjective
                });
                updatedCount++;
                updatedProjects.push(`${prefix}: ${projectName} -> ${rowData.strategicAxis} / ${rowData.strategicObjective}`);
                missingInDb.delete(prefix);
            } else {
                missingInTxt.push(projectName);
            }
        } else {
            missingInTxt.push(projectName);
        }
    });

    console.log(`\n=== PROYECTOS ACTUALIZADOS (${updatedCount}) ===`);
    updatedProjects.sort().forEach(p => console.log(p));
    
    console.log(`\n=== PROYECTOS SIN COINCIDENCIA EN TXT (${missingInTxt.length}) ===`);
    missingInTxt.forEach(p => console.log(p));

    try {
         await batch.commit();
         console.log('\n✅ Successfully updated Strategic Axis and Objective in Firestore!');
    } catch (error) {
         console.error('Error updating Firestore:', error);
    }
}

updateStrategicData();
