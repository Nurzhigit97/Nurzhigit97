// Чтение контента портфолио из Firestore через REST (публичное чтение, ключ не секретный).
const PROJECT = 'nurzhigit-portfolio';
const API_KEY = 'AIzaSyAz2UKRU5fPqgqwGGs1ixPl3e6Vc4p4W_k';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

// Значение Firestore REST → обычное JS-значение
function decode(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(decode);
  if ('mapValue' in v) return decodeFields(v.mapValue.fields ?? {});
  return null;
}
const decodeFields = (fields) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));

async function collection(name) {
  const res = await fetch(`${BASE}/${name}?pageSize=300&key=${API_KEY}`);
  if (!res.ok) throw new Error(`Firestore ${name}: ${res.status} ${await res.text()}`);
  const { documents = [] } = await res.json();
  return documents
    .map((d) => ({ id: d.name.split('/').pop(), ...decodeFields(d.fields ?? {}) }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function loadContent() {
  const [skillCategories, skills] = await Promise.all(['skillCategories', 'skills'].map(collection));
  return { skillCategories, skills };
}

/** Текст из базы: строка или { ru, en, ky } — для профиля берём английский */
export const en = (value) => (value && typeof value === 'object' ? (value.en ?? value.ru ?? '') : (value ?? ''));

/** Файл из коллекции files (резюме PDF): { name, bytes } или null, если его нет. */
export async function loadFile(id) {
  const res = await fetch(`${BASE}/files/${id}?key=${API_KEY}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore files/${id}: ${res.status} ${await res.text()}`);
  const { fields } = await res.json();
  return { name: fields.name.stringValue, bytes: Buffer.from(fields.data.bytesValue, 'base64') };
}
