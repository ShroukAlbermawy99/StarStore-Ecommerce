import cors from 'cors';
import express from 'express';
import { formatIbanDisplay, MERCHANT_BANK } from './bank.js';
import {
  DEMO_ACCOUNTS,
  STATUS_FLOW,
  advanceOrderStatus,
  createOrder,
  createSession,
  destroySession,
  findUserByToken,
  listOrdersForUser,
  publicAccount,
  setOrderStatus,
} from './store.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));

function getBearerToken(req) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token;
}

async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    const user = await findUserByToken(token);
    if (!user) {
      res.status(401).json({ error: 'Sign in required.' });
      return;
    }
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'starstore-api' });
});

app.get('/api/auth/demos', (_req, res) => {
  res.json({
    accounts: DEMO_ACCOUNTS.map((account) => publicAccount(account)),
  });
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password ?? '');
    const match = DEMO_ACCOUNTS.find(
      (account) => account.email.toLowerCase() === email && account.password === password,
    );

    if (!match) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = publicAccount(match);
    const token = await createSession(user);
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', requireAuth, async (req, res, next) => {
  try {
    await destroySession(req.token);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.get('/api/payments/bank', requireAuth, (_req, res) => {
  res.json({
    merchant: {
      accountName: MERCHANT_BANK.accountName,
      bankName: MERCHANT_BANK.bankName,
      iban: formatIbanDisplay(MERCHANT_BANK.iban),
      bic: MERCHANT_BANK.bic,
      currency: MERCHANT_BANK.currency,
      country: MERCHANT_BANK.country,
    },
    instructions:
      'Transfer the order total to the StarStore account and include the payment reference shown after checkout.',
  });
});

app.get('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const orders = await listOrdersForUser(req.user);
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

app.post('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const order = await createOrder({
      items: req.body?.items,
      payMethod: req.body?.payMethod ?? 'bank',
      bankPayment: req.body?.bankPayment,
      user: req.user,
    });
    res.status(201).json({ order });
  } catch (error) {
    if (error.status === 400) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
});

app.patch('/api/orders/:id/status', requireAuth, async (req, res, next) => {
  try {
    const result = await setOrderStatus(req.params.id, req.body?.status, req.user);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || 'Server error.' });
  }
});

app.post('/api/orders/:id/advance', requireAuth, async (req, res, next) => {
  try {
    const result = await advanceOrderStatus(req.params.id, req.user);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || 'Server error.' });
  }
});

app.get('/api/meta/status-flow', (_req, res) => {
  res.json({ statuses: STATUS_FLOW });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Server error.' });
});

app.listen(PORT, () => {
  console.log(`StarStore API listening on http://localhost:${PORT}`);
});
