const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const hasFirebase = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

let firebaseReady = false;

if (hasFirebase) {
  try {
    const { initializeApp } = await import('firebase/app');
    const { getFirestore, collection, addDoc, updateDoc, doc, onSnapshot, query, orderBy } = await import('firebase/firestore');
    const { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } = await import('firebase/auth');

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const auth = getAuth(app);
    const clientsCollection = collection(db, 'clients');

    window.__firebase = {
      addClient: async (data) => {
        const ref = await addDoc(clientsCollection, { ...data, createdAt: new Date() });
        return { id: ref.id, ...data };
      },
      updateClient: async (id, fields) => {
        await updateDoc(doc(db, 'clients', id), fields);
      },
      subscribe: (cb) => {
        return onSnapshot(query(clientsCollection, orderBy('date', 'desc')), (snap) => {
          cb(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        });
      },
    };
    firebaseReady = true;
  } catch (e) {
    console.warn('Firebase no disponible:', e.message);
  }
}

if (!firebaseReady) {
  console.log('Usando base de datos local.');
}

export function subscribeToClients(callback) {
  if (window.__firebase?.subscribe) {
    return window.__firebase.subscribe(callback);
  }
  return () => {};
}

export async function addClientToFirestore(clientData) {
  if (window.__firebase?.addClient) {
    return window.__firebase.addClient(clientData);
  }
  return null;
}

export async function updateClientInFirestore(id, updatedFields) {
  if (window.__firebase?.updateClient) {
    await window.__firebase.updateClient(id, updatedFields);
  }
}
