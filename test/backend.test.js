const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'lornex-backend-test-secret';

const app = require('../server');
const { generateToken, requireAdmin } = require('../middleware/authMiddleware');
const User = require('../models/user');
const StoreModels = require('../models/StoreModels');
const Product = require('../models/product');

const listen = (application) => new Promise((resolve) => {
  const server = application.listen(0, () => resolve(server));
});

test('preflight permits the storefront and required methods before admin auth', async (t) => {
  const server = await listen(app);
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/upload`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://lornex.netlify.app',
      'Access-Control-Request-Method': 'PATCH',
      'Access-Control-Request-Headers': 'authorization,content-type'
    }
  });

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://lornex.netlify.app');
  assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
  assert.match(response.headers.get('access-control-allow-methods'), /PATCH/);
  assert.match(response.headers.get('access-control-allow-headers'), /Authorization/i);
});

test('CORS allows Netlify deploy previews and supported localhost dev origins only', async (t) => {
  const server = await listen(app);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  for (const origin of [
    'https://preview-123.netlify.app',
    'http://localhost:5173',
    'http://localhost:3000'
  ]) {
    const response = await fetch(`${baseUrl}/`, { headers: { Origin: origin } });
    assert.equal(response.headers.get('access-control-allow-origin'), origin);
  }

  const unsupported = await fetch(`${baseUrl}/`, {
    headers: { Origin: 'https://lornex-preview.example.com' }
  });
  assert.equal(unsupported.headers.get('access-control-allow-origin'), null);
});

test('admin endpoints return 401 for a missing token without querying MongoDB', async (t) => {
  const server = await listen(app);
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/products`, {
    headers: { Origin: 'https://lornex.netlify.app' }
  });

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: 'Authentication required' });
});

test('root admin resource routes require authentication and unknown routes return JSON 404', async (t) => {
  const server = await listen(app);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  for (const resource of ['coupons', 'giftcards', 'support', 'users', 'orders']) {
    const response = await fetch(`${baseUrl}/api/${resource}`);
    assert.equal(response.status, 401, `${resource} should require admin authentication`);
    assert.deepEqual(await response.json(), { message: 'Authentication required' });
  }

  const unknown = await fetch(`${baseUrl}/api/not-an-endpoint`);
  assert.equal(unknown.status, 404);
  assert.deepEqual(await unknown.json(), { message: 'Route not found' });
});

test('public config and CMS pages routes return JSON defaults without admin auth', async (t) => {
  const server = await listen(app);
  const originalFindOneAndUpdate = StoreModels.StoreConfig.findOneAndUpdate;
  const config = {
    showPromoOffers: false,
    showFlashSale: false,
    soundEffectsEnabled: true,
    cmsPages: { aboutUs: 'About Lornex', privacyPolicy: 'Privacy details' }
  };
  StoreModels.StoreConfig.findOneAndUpdate = async () => config;
  t.after(() => {
    StoreModels.StoreConfig.findOneAndUpdate = originalFindOneAndUpdate;
    return new Promise((resolve) => server.close(resolve));
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const configResponse = await fetch(`${baseUrl}/api/config`);
  assert.equal(configResponse.status, 200);
  assert.deepEqual(await configResponse.json(), config);

  const pagesResponse = await fetch(`${baseUrl}/api/pages`);
  assert.equal(pagesResponse.status, 200);
  assert.deepEqual(await pagesResponse.json(), [
    { slug: 'aboutUs', title: 'About Us', content: 'About Lornex' },
    { slug: 'privacyPolicy', title: 'Privacy Policy', content: 'Privacy details' }
  ]);
});

test('admin can update storefront visibility flags through PATCH /api/config', async (t) => {
  const server = await listen(app);
  const originalFindOneAndUpdate = StoreModels.StoreConfig.findOneAndUpdate;
  const originalFindById = User.findById;
  const config = { showPromoOffers: true, showFlashSale: true, soundEffectsEnabled: false };
  let configUpdate;
  StoreModels.StoreConfig.findOneAndUpdate = async (filter, update) => {
    if (update.$set) configUpdate = update.$set;
    return config;
  };
  User.findById = async () => ({ isAdmin: true });
  t.after(() => {
    StoreModels.StoreConfig.findOneAndUpdate = originalFindOneAndUpdate;
    User.findById = originalFindById;
    return new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/config`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${generateToken('64b000000000000000000001')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(config)
  });
  assert.equal(response.status, 200);
  assert.deepEqual(configUpdate, config);
});

test('store config schema defaults storefront visibility flags safely', () => {
  const config = new StoreModels.StoreConfig();
  assert.equal(config.showPromoOffers, false);
  assert.equal(config.showFlashSale, false);
  assert.equal(config.soundEffectsEnabled, true);
});

test('product writes require an authenticated admin', async (t) => {
  const server = await listen(app);
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Unauthenticated product' })
  });
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: 'Authentication required' });
});

test('JWT generation and verification share JWT_SECRET and admin status uses isAdmin', async () => {
  const token = generateToken('64b000000000000000000001');
  assert.equal(jwt.verify(token, process.env.JWT_SECRET).id, '64b000000000000000000001');

  const originalFindById = User.findById;
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    User.findById = async () => ({ isAdmin: false });
    await requireAdmin({ get: () => `Bearer ${token}` }, response, () => {
      throw new Error('Non-admin user must not pass authorization');
    });
    assert.equal(response.statusCode, 403);
    assert.deepEqual(response.body, { message: 'Admin access required' });
  } finally {
    User.findById = originalFindById;
  }

  const expiredResponse = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  const expiredToken = jwt.sign(
    { id: '64b000000000000000000001' },
    process.env.JWT_SECRET,
    { expiresIn: -1 }
  );
  await requireAdmin({ get: () => `Bearer ${expiredToken}` }, expiredResponse, () => {
    throw new Error('Expired token must not pass authorization');
  });
  assert.equal(expiredResponse.statusCode, 401);
  assert.deepEqual(expiredResponse.body, { message: 'Authentication token has expired' });
});

test('admin and storefront routes use one schema that accepts frontend product fields', async () => {
  assert.equal(StoreModels.Product, Product);
  const product = new Product({
    name: 'Test product',
    sku: '',
    brand: 'Lornex',
    description: 'Product description',
    price: 99,
    originalPrice: 120,
    discountPrice: 99,
    category: 'Audio',
    image: 'https://example.test/product.png',
    mainImage: 'https://example.test/product.png',
    images: ['https://example.test/product.png'],
    stock: 5,
    countInStock: 5,
    colors: ['Black'],
    isNewArrival: true
  });

  await assert.doesNotReject(product.validate());
  assert.equal(product.sku, undefined);
  assert.equal(product.colors[0], 'Black');
  assert.equal(product.countInStock, 5);
});

test('JSON base64 image upload returns a usable URL', async (t) => {
  const server = await listen(app);
  const originalFindById = User.findById;
  const uploadedPaths = [];
  t.after(async () => {
    User.findById = originalFindById;
    await Promise.all(uploadedPaths.map((filePath) => fs.unlink(filePath).catch(() => {})));
    await new Promise((resolve) => server.close(resolve));
  });

  User.findById = async () => ({ isAdmin: true });
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/upload`, {
    method: 'POST',
    headers: {
      Origin: 'https://lornex.netlify.app',
      Authorization: `Bearer ${generateToken('64b000000000000000000001')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      files: [{ data: 'data:image/png;base64,aGVsbG8=' }]
    })
  });

  assert.equal(response.status, 200);
  const result = await response.json();
  const filename = decodeURIComponent(new URL(result.url).pathname.split('/').pop());
  uploadedPaths.push(path.join(__dirname, '../uploads', filename));
  assert.equal(result.urls.length, 1);
  assert.equal(result.url, result.urls[0]);
  assert.match(result.url, /^http:\/\/127\.0\.0\.1:\d+\/uploads\/LRX-[\w-]+\.png$/);
  assert.equal((await fetch(result.url)).status, 200);
});

test('missing JWT_SECRET produces a safe configuration error', async (t) => {
  const server = await listen(app);
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = '';
  t.after(() => {
    process.env.JWT_SECRET = originalSecret;
    return new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/products`);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { message: 'Authentication is not configured' });
});
