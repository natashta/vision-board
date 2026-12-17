// Всё хранится в браузере: расстановка в localStorage, свои фото в IndexedDB.
// Захочется облако: меняется только этот файл.
const STATE_KEY = 'vision-board';
const DB_NAME = 'vision-board';
const STORE = 'photos';

export function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY));
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // приватный режим: карта живёт до закрытия вкладки
  }
}

const open = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => { db.close(); resolve(request?.result); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}

export const loadPhotos = () => run('readonly', (store) => store.getAll());
export const savePhoto = (photo) => run('readwrite', (store) => store.put(photo));
export const deletePhoto = (id) => run('readwrite', (store) => store.delete(id));
