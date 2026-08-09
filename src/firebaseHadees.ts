import { 
  collection, 
  onSnapshot, 
  addDoc, 
  query, 
  orderBy, 
  getDocs 
} from 'firebase/firestore';
import { db } from './firebase';
import { HadeesItem, UploadHadeesInput } from './types';
import { SEED_HADEES } from './seedData';

const HADEES_COLLECTION = 'hadees';

// Error logging helper conforming to firebase-integration guidelines
export function handleFirestoreError(error: unknown, operationType: string, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Operation Error: ', JSON.stringify(errInfo));
}

/**
 * Subscribe to realtime updates for Hadees collection
 */
export function subscribeToHadees(onData: (items: HadeesItem[]) => void) {
  try {
    const q = query(collection(db, HADEES_COLLECTION), orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const dbItems: HadeesItem[] = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      } as HadeesItem));

      // Always merge SEED_HADEES and Firestore dbItems to ensure complete catalog
      const itemMap = new Map<string, HadeesItem>();
      
      // Seed data first
      for (const item of SEED_HADEES) {
        const key = item.id || `${item.book.toLowerCase()}-${item.hadithNumber}`;
        itemMap.set(key, item);
      }

      // Firestore user data / additions on top
      for (const item of dbItems) {
        const key = item.id || `${item.book.toLowerCase()}-${item.hadithNumber}`;
        itemMap.set(key, item);
      }

      const mergedList = Array.from(itemMap.values());
      onData(mergedList);

      // If database is completely empty, trigger seed upload
      if (dbItems.length === 0) {
        seedInitialHadeesIfEmpty();
      }
    }, (error) => {
      handleFirestoreError(error, 'list', HADEES_COLLECTION);
      // Fallback to local seed data if network error or permissions issue
      onData(SEED_HADEES);
    });
  } catch (error) {
    handleFirestoreError(error, 'list', HADEES_COLLECTION);
    onData(SEED_HADEES);
    return () => {};
  }
}

/**
 * Upload a new Hadees entry
 */
export async function addHadeesToFirestore(input: UploadHadeesInput): Promise<string> {
  try {
    const docData = {
      book: input.book,
      bookNumber: input.bookNumber || '1',
      hadithNumber: input.hadithNumber,
      chapterName: input.chapterName || '',
      arabicText: input.arabicText,
      englishTranslation: input.englishTranslation,
      urduTranslation: input.urduTranslation || '',
      narrator: input.narrator || '',
      grade: input.grade || 'Sahih',
      category: input.category || 'Intentions & Sincerity',
      tags: input.tags ? input.tags.split(',').map(t => t.trim()) : [],
      uploaderName: input.uploaderName || 'Community Member',
      isFeatured: false,
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, HADEES_COLLECTION), docData);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, 'create', HADEES_COLLECTION);
    throw error;
  }
}

/**
 * Seed initial Hadith data if collection is completely empty
 */
export async function seedInitialHadeesIfEmpty() {
  try {
    const snapshot = await getDocs(collection(db, HADEES_COLLECTION));
    if (snapshot.empty) {
      console.log('Seeding initial authentic Hadiths to Firestore...');
      for (const item of SEED_HADEES) {
        const { id, ...data } = item;
        await addDoc(collection(db, HADEES_COLLECTION), data);
      }
    }
  } catch (error) {
    console.warn('Initial seeding skipped or already present:', error);
  }
}
