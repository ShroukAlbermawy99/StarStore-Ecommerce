import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const ordersPath = path.join(dataDir, 'orders.json');
const sessionsPath = path.join(dataDir, 'sessions.json');

export const DEMO_ACCOUNTS = [
  {
    id: 'user-alex',
    name: 'Alex Parent',
    email: 'user@starstore.com',
    password: 'user123',
    role: 'user',
  },
  {
    id: 'admin-star',
    name: 'StarStore Admin',
    email: 'admin@starstore.com',
    password: 'admin123',
    role: 'admin',
  },
];

const STATUS_FLOW = ['placed', 'packing', 'shipped', 'delivered'];

async function ensureDataFiles() {
  await mkdir(dataDir, { recursive: true });
  for (const file of [ordersPath, sessionsPath]) {
    try {
      await readFile(file, 'utf8');
    } catch {
      await writeFile(file, '[]', 'utf8');
    }
  }
}

async function readJson(filePath) {
  await ensureDataFiles();
  const raw = await readFile(filePath, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeJson(filePath, value) {
  await ensureDataFiles();
  await writeFile(filePath, JSON.stringify(value, null, 2), 'utf8');
}

export function publicAccount(account) {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
  };
}

export function parsePriceCents(label) {
  const cleaned = String(label ?? '').replace(/[^0-9.]/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    return 0;
  }
  return Math.round(value * 100);
}

export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export async function createSession(user) {
  const sessions = await readJson(sessionsPath);
  const token = randomUUID();
  sessions.push({
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  });
  await writeJson(sessionsPath, sessions);
  return token;
}

export async function destroySession(token) {
  const sessions = await readJson(sessionsPath);
  await writeJson(
    sessionsPath,
    sessions.filter((session) => session.token !== token),
  );
}

export async function findUserByToken(token) {
  if (!token) {
    return null;
  }
  const sessions = await readJson(sessionsPath);
  const session = sessions.find((entry) => entry.token === token);
  if (!session) {
    return null;
  }
  const account = DEMO_ACCOUNTS.find((entry) => entry.id === session.userId);
  return account ? publicAccount(account) : null;
}

export async function listOrdersForUser(user) {
  const orders = await readJson(ordersPath);
  const sorted = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (user.role === 'admin') {
    return sorted;
  }
  return sorted.filter((order) => order.userId === user.id);
}

export async function createOrder({ items, payMethod, bankPayment, user }) {
  const safeItems = (items ?? []).map((item) => ({
    id: String(item.id ?? ''),
    title: String(item.title ?? 'Item'),
    imageSrc: String(item.imageSrc ?? ''),
    imageAlt: item.imageAlt ? String(item.imageAlt) : undefined,
    priceBefore: item.priceBefore ? String(item.priceBefore) : undefined,
    priceAfter: String(item.priceAfter ?? '$0.00'),
    tag: item.tag ? String(item.tag) : undefined,
    qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
  }));

  if (!safeItems.length) {
    const error = new Error('Order requires at least one item.');
    error.status = 400;
    throw error;
  }

  if (payMethod !== 'bank') {
    const error = new Error('Only bank transfer is accepted.');
    error.status = 400;
    throw error;
  }

  // Lazy import keeps store usable without circular deps in older node setups.
  const { MERCHANT_BANK, buildPaymentReference, validateBankPayment } = await import('./bank.js');
  const payer = validateBankPayment(bankPayment);

  const totalCents = safeItems.reduce(
    (sum, item) => sum + parsePriceCents(item.priceAfter) * item.qty,
    0,
  );
  const now = new Date().toISOString();
  const id = `SS-${Date.now().toString().slice(-8)}`;
  const paymentReference = buildPaymentReference(id);

  const order = {
    id,
    createdAt: now,
    updatedAt: now,
    status: 'placed',
    payMethod: 'bank',
    paymentStatus: 'received',
    totalCents,
    totalLabel: formatMoney(totalCents),
    items: safeItems,
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    bankPayment: {
      payerAccountHolder: payer.accountHolder,
      payerBankName: payer.bankName,
      payerIbanMasked: payer.ibanMasked,
      paymentReference,
      merchantAccountName: MERCHANT_BANK.accountName,
      merchantIbanMasked: MERCHANT_BANK.iban.replace(/^(.{4}).+(.{4})$/, '$1 **** **** $2'),
      currency: MERCHANT_BANK.currency,
      confirmedAt: now,
    },
  };

  const orders = await readJson(ordersPath);
  orders.unshift(order);
  await writeJson(ordersPath, orders);
  return order;
}

export async function setOrderStatus(orderId, status, user) {
  if (user.role !== 'admin') {
    const error = new Error('Only admins can change order status.');
    error.status = 403;
    throw error;
  }
  if (!STATUS_FLOW.includes(status)) {
    const error = new Error('Invalid order status.');
    error.status = 400;
    throw error;
  }

  const orders = await readJson(ordersPath);
  const index = orders.findIndex((order) => order.id === orderId);
  if (index < 0) {
    const error = new Error('Order not found.');
    error.status = 404;
    throw error;
  }

  if (orders[index].status === status) {
    return { changed: false, order: orders[index] };
  }

  orders[index] = {
    ...orders[index],
    status,
    updatedAt: new Date().toISOString(),
  };
  await writeJson(ordersPath, orders);
  return { changed: true, order: orders[index] };
}

export async function advanceOrderStatus(orderId, user) {
  const orders = await readJson(ordersPath);
  const order = orders.find((entry) => entry.id === orderId);
  if (!order) {
    const error = new Error('Order not found.');
    error.status = 404;
    throw error;
  }
  const index = STATUS_FLOW.indexOf(order.status);
  const next = STATUS_FLOW[Math.min(index + 1, STATUS_FLOW.length - 1)];
  return setOrderStatus(orderId, next, user);
}

export { STATUS_FLOW };
