/**
 * Script to remove duplicate area documents from Firestore.
 * Uses the client SDK (no firebase-admin needed).
 * Run with: npx ts-node -P tsconfig.scripts.json scripts/remove-duplicate-areas.ts
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, query, orderBy, writeBatch } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!getApps().length) {
  initializeApp(firebaseConfig);
}

const db = getFirestore();

async function removeDuplicateAreas() {
  const areasCollection = collection(db, 'areas');
  const q = query(areasCollection, orderBy('name'));
  const snapshot = await getDocs(q);

  const seenNames = new Map<string, string>(); // name -> first doc ID
  const toDelete: string[] = [];

  snapshot.docs.forEach(document => {
    const name = document.data().name as string;
    if (seenNames.has(name)) {
      console.log(`  ⚠  Duplicate found: "${name}" (doc ID: ${document.id}) — will delete`);
      toDelete.push(document.id);
    } else {
      seenNames.set(name, document.id);
      console.log(`  ✓  Keeping: "${name}" (doc ID: ${document.id})`);
    }
  });

  if (toDelete.length === 0) {
    console.log('\n✅ No duplicates found. Nothing to delete.');
    return;
  }

  console.log(`\n🗑  Deleting ${toDelete.length} duplicate document(s)...`);

  // writeBatch supports up to 500 ops
  const batch = writeBatch(db);
  toDelete.forEach(id => {
    batch.delete(doc(db, 'areas', id));
  });
  await batch.commit();

  console.log('✅ Done! Duplicate areas removed from Firestore.');
}

removeDuplicateAreas().catch(console.error);
