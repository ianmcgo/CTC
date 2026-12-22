// The books' own pictures are not in this repository. They come in one private file that is
// loaded once on each device and kept in the browser. Without it the picture slots stay hidden.
//
// The file is JSON: { "format": "ctc-pictures", "images": { "<id>": { "caption": "...", "src": "data:image/..." } } }

const DB = 'ctc';
const STORE = 'art';

function open() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(mode, action) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** Checks a picture file and returns its images. Throws an Error with a message fit to show. */
export function readPack(json) {
  let pack;
  try {
    pack = JSON.parse(json);
  } catch {
    throw new Error('That is not a picture file. Choose the file that ends in .ctcpics.');
  }
  const images = Object.entries(pack?.images ?? {})
    .filter(([, image]) => /^data:image\/(png|jpeg|webp);base64,/.test(image?.src));
  if (pack?.format !== 'ctc-pictures' || !images.length) {
    throw new Error('That file has no pictures in it. Choose the file that ends in .ctcpics.');
  }
  return images;
}

export async function loadPack(file) {
  const images = readPack(await file.text());
  await withStore('readwrite', store => {
    store.clear();
    let last;
    for (const [id, image] of images) last = store.put(image, id);
    return last;
  });
  await navigator.storage?.persist?.();
  return images.length;
}

export const countPictures = () => withStore('readonly', store => store.count()).catch(() => 0);
export const removePictures = () => withStore('readwrite', store => store.clear());

/** Fills the picture slots inside an element with whatever this device has. */
export async function fillArt(element) {
  for (const slot of element.querySelectorAll('[data-art]')) {
    const image = await withStore('readonly', store => store.get(slot.dataset.art)).catch(() => null);
    if (!image) continue;
    const img = new Image();
    img.src = image.src;
    img.alt = image.caption ?? '';
    slot.replaceChildren(img);
    if (image.caption) {
      const caption = document.createElement('figcaption');
      caption.className = 'note';
      caption.textContent = image.caption;
      slot.append(caption);
    }
    slot.hidden = false;
  }
}
