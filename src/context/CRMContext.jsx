import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { db } from '../lib/db';
import { subscribeToClients, addClientToFirestore, updateClientInFirestore } from '../lib/firebase';

const CRMContext = createContext();

export function useCRM() {
  return useContext(CRMContext);
}

const COLLECTION = 'clients';

const seedData = [
  { id: 'mock-1', name: "Ana García", business: "Joyería Artesanal", stage: 3, route: "CRECE", date: new Date().toISOString() },
  { id: 'mock-2', name: "Carlos Vargas", business: "SaaS Logística", stage: 1, route: "IMPULSA", date: new Date().toISOString() }
];

export function CRMProvider({ children }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.seed(COLLECTION, seedData);
    setClients(db.findAll(COLLECTION));
    setLoading(false);

    const unsubscribe = subscribeToClients((firebaseClients) => {
      if (firebaseClients.length > 0) {
        firebaseClients.forEach(fc => {
          const existing = db.findById(COLLECTION, fc.id);
          if (existing) {
            db.update(COLLECTION, fc.id, fc);
          } else {
            db.insert(COLLECTION, fc);
          }
        });
        setClients(db.findAll(COLLECTION));
      }
    });

    return () => unsubscribe();
  }, []);

  const addClient = useCallback(async (clientData) => {
    const newClient = {
      ...clientData,
      date: new Date().toISOString(),
      stage: clientData.stage ?? 1
    };

    if (newClient.id) {
      const saved = db.update(COLLECTION, newClient.id, newClient);
      setClients(db.findAll(COLLECTION));
      try { await updateClientInFirestore(newClient.id, newClient); } catch {}
      return saved;
    }

    const saved = db.insert(COLLECTION, newClient);
    setClients(db.findAll(COLLECTION));

    try {
      const firebaseResult = await addClientToFirestore(newClient);
      if (firebaseResult?.id) {
        db.update(COLLECTION, saved.id, { id: firebaseResult.id });
        setClients(db.findAll(COLLECTION));
      }
    } catch {}

    return { ...newClient, id: saved.id };
  }, []);

  const updateClientStage = useCallback(async (id, newStage) => {
    db.update(COLLECTION, id, { stage: newStage });
    setClients(db.findAll(COLLECTION));
    try { await updateClientInFirestore(id, { stage: newStage }); } catch {}
  }, []);

  const updateClient = useCallback(async (id, updatedFields) => {
    db.update(COLLECTION, id, updatedFields);
    setClients(db.findAll(COLLECTION));
    try { await updateClientInFirestore(id, updatedFields); } catch {}
  }, []);

  const deleteClient = useCallback(async (id) => {
    db.update(COLLECTION, id, { archived: true, archivedAt: new Date().toISOString() });
    setClients(db.findAll(COLLECTION));
    try { await updateClientInFirestore(id, { archived: true, archivedAt: new Date().toISOString() }); } catch {}
  }, []);

  const restoreClient = useCallback(async (id) => {
    db.update(COLLECTION, id, { archived: false });
    setClients(db.findAll(COLLECTION));
    try { await updateClientInFirestore(id, { archived: false }); } catch {}
  }, []);

  const getArchivedClients = useCallback(() => clients.filter(c => c.archived), [clients]);
  const getActiveClients = useCallback(() => clients.filter(c => !c.archived), [clients]);

  return (
    <CRMContext.Provider value={{
      clients,
      addClient,
      updateClient,
      updateClientStage,
      deleteClient,
      restoreClient,
      getArchivedClients,
      getActiveClients,
      loading
    }}>
      {children}
    </CRMContext.Provider>
  );
}
