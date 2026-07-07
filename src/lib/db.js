const DB_PREFIX = 'elore_';

function getCollection(name) {
  try {
    const raw = localStorage.getItem(DB_PREFIX + name);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCollection(name, data) {
  try {
    localStorage.setItem(DB_PREFIX + name, JSON.stringify(data));
  } catch (e) {
    console.warn('Error saving to localStorage:', e);
  }
}

let idCounter = Date.now();

function genId() {
  return `id_${++idCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export const db = {
  findAll(collection) {
    return getCollection(collection);
  },

  findById(collection, id) {
    return getCollection(collection).find(item => item.id === id) || null;
  },

  insert(collection, doc) {
    const data = getCollection(collection);
    const newDoc = { ...doc, id: doc.id || genId() };
    data.unshift(newDoc);
    saveCollection(collection, data);
    return newDoc;
  },

  update(collection, id, changes) {
    const data = getCollection(collection);
    const idx = data.findIndex(item => item.id === id);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...changes };
    saveCollection(collection, data);
    return data[idx];
  },

  delete(collection, id) {
    const data = getCollection(collection);
    const filtered = data.filter(item => item.id !== id);
    if (filtered.length === data.length) return false;
    saveCollection(collection, filtered);
    return true;
  },

  clear(collection) {
    localStorage.removeItem(DB_PREFIX + collection);
  },

  seed(collection, docs) {
    const existing = getCollection(collection);
    if (existing.length === 0) {
      saveCollection(collection, docs.map(d => ({ ...d, id: d.id || genId() })));
    }
  }
};
