// Всё хранится в браузере: расстановка в localStorage, свои фото в IndexedDB.
// Захочется облако: меняется только этот файл.
const STATE_KEY = 'vision-board';
const DB_NAME = 'vision-board';
const STORE = 'photos';

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY));
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // приватный режим: карта живёт до закрытия вкладки
  }
}

const openDb = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function run(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => { db.close(); resolve(request?.result); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}

const loadPhotos = () => run('readonly', (store) => store.getAll());
const savePhoto = (photo) => run('readwrite', (store) => store.put(photo));
const deletePhoto = (id) => run('readwrite', (store) => store.delete(id));
