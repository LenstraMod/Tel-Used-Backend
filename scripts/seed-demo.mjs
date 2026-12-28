// Demo data for trying the app locally, through the running API.
// Run with the server up: node scripts/seed-demo.mjs
// Product photos come from the frontend repo. If yours is elsewhere, set
// DEMO_PHOTOS to the folder with image.jpg and image-1.jpg to image-4.jpg.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const API = 'http://localhost:3000';
const PHOTOS =
  process.env.DEMO_PHOTOS ??
  join(import.meta.dirname, '../../Tel-Used/Tel-Used-Front-End/src/assets');

// Local test accounts only
const seller = {
  username: 'demoseller',
  email: 'seller@example.com',
  password: 'demo12345',
};
const buyer = {
  username: 'demobuyer',
  email: 'buyer@example.com',
  password: 'demo12345',
};

// name, position in GET /categories, image, price, city, tags
const products = [
  ['Sneaker Nike bekas', 4, 'image.jpg', 200000, 'Bandung', 'casual,unisex'],
  ['Jaket casual', 4, 'image-1.jpg', 90000, 'Bandung', 'casual,vintage'],
  ['Rice cooker kos', 3, 'image-2.jpg', 120000, 'Jakarta', 'second'],
  ['Kamera digital', 2, 'image-3.jpg', 750000, 'Surabaya', 'hitam'],
  ['Kipas angin mini', 3, 'image-4.jpg', 40000, 'Bandung', 'second'],
];

async function call(path, options = {}) {
  const res = await fetch(API + path, options);
  const body = await res.json();
  if (!res.ok && res.status !== 409) {
    throw new Error(`${path}: ${res.status} ${JSON.stringify(body)}`);
  }
  return body;
}

const json = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

async function login(account) {
  await call('/auth/register', json(account));
  const { email, password } = account;
  const { accessToken } = await call('/auth/login', json({ email, password }));
  return { Authorization: `Bearer ${accessToken}` };
}

const auth = await login(seller);
await login(buyer);

// Rough city coordinates, so the distance filter has something to measure
const COORDS = {
  Bandung: [-6.9745, 107.632],
  Jakarta: [-6.2088, 106.8456],
  Surabaya: [-7.2575, 112.7521],
};

const existing = await call('/products/mine', { headers: auth });
if (existing.length > 0) {
  console.log('Demo products already exist.');
  process.exit(0);
}

const categories = await call('/categories');
for (const [name, category, image, price, city, tags] of products) {
  const form = new FormData();
  form.set('name', name);
  form.set('description', `${name}, kondisi baik. Data contoh.`);
  form.set('price', String(price));
  form.set('categoryId', String(categories[category].id));
  form.set('city', city);
  form.set('tags', tags);
  form.set('latitude', String(COORDS[city][0]));
  form.set('longitude', String(COORDS[city][1]));
  const bytes = await readFile(join(PHOTOS, image));
  form.set('photos', new Blob([bytes], { type: 'image/jpeg' }), image);
  await call('/products', { method: 'POST', headers: auth, body: form });
}
console.log(`Added ${products.length} products.`);
