import { assertLocalEmulators } from '../../../scripts/local-services.mjs';
import { colours, products } from './fixtures/catalog.mjs';

const PROJECT_ID = 'demo-aso-atelier-local';
const API_KEY = 'demo-key';
const AUTH_BASE = 'http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1';
const PASSWORD = 'Atelier#2026';

if (process.env.NODE_ENV === 'production' || process.env.FIREBASE_ADMIN_MODE === 'production') {
  throw new Error('Synthetic seeding is only available in local development');
}
await assertLocalEmulators();

// Reject unsafe or unowned environments before loading either Firebase SDK.
const { getAdminServices } = await import('@aso-atelier/firebase-server/internal');
const { initializeApp } = await import('firebase/app');
const { getFirestore, connectFirestoreEmulator, doc, setDoc, Timestamp } =
  await import('firebase/firestore');

// Controlled local provisioning is a trusted internal context, never a request UID.
Object.assign(process.env, {
  FIREBASE_ADMIN_MODE: 'emulator', FIREBASE_ADMIN_PROJECT_ID: PROJECT_ID,
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9199', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8180',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: PROJECT_ID, NEXT_PUBLIC_USE_FIREBASE_EMULATOR: 'true',
});
const { db: provisioningDb } = getAdminServices();

const app = initializeApp({ apiKey: API_KEY, projectId: PROJECT_ID });
const db = getFirestore(app);
connectFirestoreEmulator(db, '127.0.0.1', 8180);

const users = [
  {
    email: 'ada@asoatelier.test',
    firstName: 'Ada',
    lastName: 'Okonkwo',
    phoneNumber: '+1 416 555 0148',
    isAdmin: true,
  },
  {
    email: 'tunde@asoatelier.test',
    firstName: 'Tunde',
    lastName: 'Adeyemi',
    phoneNumber: '+1 416 555 0172',
    isAdmin: false,
  },
  {
    email: 'amina@asoatelier.test',
    firstName: 'Amina',
    lastName: 'Bello',
    phoneNumber: '+1 647 555 0194',
    isAdmin: false,
  },
];

async function authRequest(path, body) {
  const response = await fetch(`${AUTH_BASE}/${path}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    const message = payload.error?.message || response.statusText;
    const error = new Error(message);
    error.code = message;
    throw error;
  }
  return payload;
}

async function ensureUser(person) {
  let account;
  try {
    account = await authRequest('accounts:signUp', {
      email: person.email,
      password: PASSWORD,
      returnSecureToken: true,
    });
  } catch (error) {
    if (error.code !== 'EMAIL_EXISTS') throw error;
    account = await authRequest('accounts:signInWithPassword', {
      email: person.email,
      password: PASSWORD,
      returnSecureToken: true,
    });
  }

  const verifyResponse = await fetch(
    'http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/projects/demo-aso-atelier-local/accounts:update',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer owner',
      },
      body: JSON.stringify({
        localId: account.localId,
        emailVerified: true,
      }),
    }
  );
  if (!verifyResponse.ok) {
    throw new Error(await verifyResponse.text());
  }

  await provisioningDb.doc(`users/${account.localId}`).set({
    firstName: person.firstName,
    lastName: person.lastName,
    email: person.email,
    phoneNumber: person.phoneNumber,
    isAdmin: person.isAdmin,
    createdAt: new Date('2026-03-02T15:00:00Z'),
  });

  return account.localId;
}

function money(subTotal) {
  const shippingCost = subTotal >= 160 ? 0 : 5.99;
  const tax = Math.round(subTotal * 0.13 * 100) / 100;
  const total = Math.round((subTotal + shippingCost + tax) * 100) / 100;
  return { subTotal, shippingCost, tax, total };
}

function address(person) {
  return {
    firstName: person.firstName,
    lastName: person.lastName,
    address: '18 Cloth Lane',
    aptSuite: '',
    city: 'Toronto',
    state: 'ON',
    zip: 'M5V 2T6',
    country: 'Canada',
    email: person.email,
  };
}

async function main() {
  for (const colour of colours) {
    await setDoc(doc(db, 'colours', colour.id), {
      name: colour.name,
      palette: colour.palette,
    });
  }

  // Upsert the known fixture IDs; keep products created by local developers.
  for (const product of products) {
    const { id, ...data } = product;
    await setDoc(doc(db, 'allProducts', id), data);
  }

  const ids = {};
  for (const person of users) {
    ids[person.email] = await ensureUser(person);
  }

  const tunde = users[1];
  const amina = users[2];

  const orders = [
    {
      id: 'seed-order-tunde-tunic',
      userId: ids[tunde.email],
      orderId: 'ORD-SEED-TUNDE',
      deliveryStatus: 'Pending',
      reviewed: false,
      orderedOn: Timestamp.fromDate(new Date('2026-11-12T16:30:00Z')),
      orderItems: [
        {
          id: 'seed-cream-tunic',
          name: 'Cream Tunic',
          image: '/home/products/cream-tunic.jpg',
          category: 'Men',
          selectedColour: 'cream',
          size: 'l',
          qty: 1,
          maxQty: 10,
          price: 180,
          isCombo: false,
          isOneSize: false,
        },
      ],
      shippingDetails: address(tunde),
      paymentDetails: {
        paymentMethod: 'card',
        paymentStatus: 'COMPLETED',
        paymentIntentId: 'seed_pi_tunde_tunic',
        paymentAmount: 20340,
      },
      ...money(180),
    },
    {
      id: 'seed-order-amina-gown',
      userId: ids[amina.email],
      orderId: 'ORD-SEED-AMINA',
      deliveryStatus: 'Delivered',
      reviewed: false,
      orderedOn: Timestamp.fromDate(new Date('2026-10-20T14:00:00Z')),
      approvedOn: Timestamp.fromDate(new Date('2026-10-28T18:00:00Z')),
      orderItems: [
        {
          id: 'seed-adire-gown',
          name: 'Adire Gown',
          image: '/home/products/adire-gown.jpg',
          category: 'Women',
          selectedColour: 'indigo',
          size: 'm',
          qty: 1,
          maxQty: 12,
          price: 360,
          isCombo: false,
          isOneSize: false,
        },
      ],
      shippingDetails: address(amina),
      paymentDetails: {
        paymentMethod: 'card',
        paymentStatus: 'COMPLETED',
        paymentIntentId: 'seed_pi_amina_gown',
        paymentAmount: 40680,
      },
      ...money(360),
    },
    {
      id: 'seed-order-tunde-cuff',
      userId: ids[tunde.email],
      orderId: 'ORD-SEED-CUFF',
      deliveryStatus: 'Cancelled',
      reviewed: false,
      orderedOn: Timestamp.fromDate(new Date('2026-09-04T19:15:00Z')),
      cancelledOn: Timestamp.fromDate(new Date('2026-09-05T12:00:00Z')),
      orderItems: [
        {
          id: 'seed-brass-cuff',
          name: 'Brass Cuff',
          image: '/home/products/brass-cuff.jpg',
          category: 'Accessories',
          selectedColour: 'brass',
          size: 'os',
          qty: 1,
          maxQty: 14,
          price: 85,
          isCombo: false,
          isOneSize: true,
        },
      ],
      shippingDetails: address(tunde),
      paymentDetails: {
        paymentMethod: 'card',
        paymentStatus: 'COMPLETED',
        paymentIntentId: 'seed_pi_tunde_cuff',
        paymentAmount: 10204,
      },
      ...money(85),
    },
  ];

  for (const order of orders) {
    const { id, ...data } = order;
    await setDoc(doc(db, 'orders', id), data);
  }

  const byCategory = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
    return counts;
  }, {});
  console.log(`Seeded ${colours.length} colours, ${products.length} products, ${users.length} users, ${orders.length} orders.`);
  console.log(byCategory);
  console.log(`Password for every account: ${PASSWORD}`);
  for (const person of users) {
    console.log(`${person.isAdmin ? 'admin' : 'customer'}  ${person.email}`);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
