// Les photos de la semaine (sport.js : bodyDue, bodyWeeks). Elles restent
// seulement sur ce téléphone, dans le stockage du navigateur (IndexedDB, base
// « cap-photos », une photo par jour, rangée par date) : jamais dans
// localStorage (trop petit, ≈ 5 Mo pour tout Cap), jamais dans la sauvegarde,
// jamais envoyées. Réduites à 900 px de haut (≈ 100 à 150 Ko chacune).
// Le jour de la photo est noté dans days[jour].photo = true.
const DB = 'cap-photos';
const STORE = 'photos';
const MAX = 900;

function openDB() {
  return new Promise((ok, ko) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => ko(req.error);
  });
}

async function run(mode, fn) {
  const db = await openDB();
  return new Promise((ok, ko) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); ok(req?.result); };
    t.onerror = () => { db.close(); ko(t.error); };
  });
}

// La photo réduite, en JPEG.
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, MAX / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * k);
  canvas.height = Math.round(img.height * k);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close?.();
  return new Promise((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error('photo illisible'))), 'image/jpeg', 0.78));
}

// Garde la photo du jour (remplace celle déjà prise ce jour-là).
export async function savePhoto(key, file) {
  const blob = await shrink(file);
  await run('readwrite', (s) => s.put(blob, key));
  // demande au navigateur de ne pas effacer ce stockage s'il manque de place
  try { await navigator.storage?.persist?.(); } catch { /* pas grave */ }
  return blob.size;
}

// Une adresse locale (blob:) pour afficher la photo d'un jour, ou null.
export async function photoURL(key) {
  try {
    const blob = await run('readonly', (s) => s.get(key));
    return blob ? URL.createObjectURL(blob) : null;
  } catch {
    return null;
  }
}
