/**
 * Script to remove duplicate area documents from Firestore.
 * Run with: node scripts/remove-duplicate-areas.js
 */

require('dotenv').config();

const { initializeApp, getApps } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, query, orderBy, writeBatch } = require('firebase/firestore');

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
  console.log('🔍 Scanning areas collection for duplicates...\n');
  
  const areasCollection = collection(db, 'areas');
  const q = query(areasCollection, orderBy('name'));
  const snapshot = await getDocs(q);

  const seenNames = new Map(); // name -> first doc ID
  const toDelete = [];

  snapshot.docs.forEach(document => {
    const name = document.data().name;
    if (seenNames.has(name)) {
      console.log(`  ⚠  Duplicate: "${name}" (ID: ${document.id}) → will delete`);
      toDelete.push(document.id);
    } else {
      seenNames.set(name, document.id);
      console.log(`  ✓  Keep:      "${name}" (ID: ${document.id})`);
    }
  });

  if (toDelete.length === 0) {
    console.log('\n✅ No duplicates found. Firestore is clean!');
    process.exit(0);
  }

  console.log(`\n🗑  Deleting ${toDelete.length} duplicate(s)...`);
  const batch = writeBatch(db);
  toDelete.forEach(id => {
    batch.delete(doc(db, 'areas', id));
  });
  await batch.commit();

  console.log('✅ Done! Duplicate areas removed from Firestore.');
  process.exit(0);
}

removeDuplicateAreas().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
