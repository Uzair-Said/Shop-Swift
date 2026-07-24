const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const admin = require('firebase-admin');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// FIREBASE ADMIN SETUP
// To use real data, download your serviceAccountKey.json 
// from Firebase Project Settings -> Service Accounts
// and place it in the backend folder.
// ---------------------------------------------------------
let db;
try {
  const serviceAccount = require('./serviceAccountKey.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL || "https://shopswift-4be10-default-rtdb.firebaseio.com/" // Update with real URL
  });
  db = admin.database();
  console.log("Firebase Admin SDK initialized successfully.");
} catch (err) {
  console.warn("⚠️ Warning: serviceAccountKey.json not found or invalid.");
  console.warn("⚠️ Starting server in MOCK mode. Data will not persist to Firebase.");
  // Mock DB for development
  let mockData = {
    products: {},
    orders: {},
    categories: {
      "cat_1": { name: "mobile" },
      "cat_2": { name: "laptop" },
      "cat_3": { name: "speaker" },
      "cat_4": { name: "watch" },
      "cat_5": { name: "powerbank" },
      "cat_6": { name: "wallcharger" },
      "cat_7": { name: "earbuds" },
      "cat_8": { name: "accessory" },
      "cat_9": { name: "tv" },
      "cat_10": { name: "electronics" },
      "cat_11": { name: "headphone" },
      "cat_12": { name: "phone" }
    },
    settings: {
      admins: ['uzair@gmail.com', 'safeer29june@gmail.com'],
      shippingRate: 150
    }
  };

  // Basic mock ref object to simulate Firebase Admin behavior
  db = {
    ref: (path) => ({
      once: async (event) => ({
        val: () => {
          const keys = path.split('/').filter(k => k);
          let current = mockData;
          for (let key of keys) {
            if (current[key] === undefined) return null;
            current = current[key];
          }
          return current;
        }
      }),
      set: async (value) => {
        const keys = path.split('/').filter(k => k);
        let current = mockData;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) current[keys[i]] = {};
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
      },
      push: () => ({
        key: 'mock_id_' + Date.now(),
        set: async (value) => {
          const id = 'mock_id_' + Date.now();
          if (path === 'orders') mockData.orders[id] = value;
          if (path === 'products') mockData.products[id] = value;
          if (path === 'categories') mockData.categories[id] = value;
          return { key: id };
        }
      }),
      update: async (value) => {
        const keys = path.split('/').filter(k => k);
        let current = mockData;
        for (let key of keys) {
          if (!current[key]) current[key] = {};
          current = current[key];
        }
        Object.assign(current, value);
      },
      remove: async () => {
        const keys = path.split('/').filter(k => k);
        let current = mockData;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) return;
          current = current[keys[i]];
        }
        delete current[keys[keys.length - 1]];
      }
    })
  };
}

// ==========================================
// API ROUTES
// ==========================================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Shop Swift API is running!' });
});

// --- SETTINGS ---
app.get('/api/settings', async (req, res) => {
  try {
    const snapshot = await db.ref('settings').once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    await db.ref('settings').set(req.body);
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- PRODUCTS ---
app.get('/api/products', async (req, res) => {
  try {
    const snapshot = await db.ref('products').once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const newRef = db.ref('products').push();
    await newRef.set(req.body);
    res.status(201).json({ id: newRef.key, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    await db.ref(`products/${req.params.id}`).update(req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await db.ref(`products/${req.params.id}`).remove();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- CATEGORIES ---
app.get('/api/categories', async (req, res) => {
  try {
    const snapshot = await db.ref('categories').once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const newRef = db.ref('categories').push();
    await newRef.set(req.body);
    res.status(201).json({ id: newRef.key, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    await db.ref(`categories/${req.params.id}`).update(req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    await db.ref(`categories/${req.params.id}`).remove();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- ORDERS ---
app.get('/api/orders', async (req, res) => {
  try {
    const snapshot = await db.ref('orders').once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const newRef = db.ref('orders').push();

    // Set the order
    await newRef.set(req.body);

    // Decrement stock levels for each item
    if (req.body.items && Array.isArray(req.body.items)) {
      for (const item of req.body.items) {
        if (item.id) {
          const productSnap = await db.ref(`products/${item.id}`).once('value');
          const product = productSnap.val();
          if (product) {
            let updates = {};

            // Decrement overall stock
            const currentQty = Number(product.quantity || 0);
            const newQty = Math.max(0, currentQty - item.qty);
            updates['quantity'] = newQty;

            // Decrement variant stock if applicable
            if (item.variantId && product.variants) {
              const variantIndex = product.variants.findIndex(v => v.id === item.variantId);
              if (variantIndex !== -1) {
                const currentVariantQty = Number(product.variants[variantIndex].quantity || 0);
                const newVariantQty = Math.max(0, currentVariantQty - item.qty);
                updates[`variants/${variantIndex}/quantity`] = newVariantQty;
              }
            }

            await db.ref(`products/${item.id}`).update(updates);
          }
        }
      }
    }

    res.status(201).json({ id: newRef.key, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  try {
    await db.ref(`orders/${req.params.id}`).update({ status: req.body.status });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    await db.ref(`orders/${req.params.id}`).remove();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- REVIEWS ---
app.get('/api/products/:productId/reviews', async (req, res) => {
  try {
    const snapshot = await db.ref(`products/${req.params.productId}/reviews`).once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products/:productId/reviews', async (req, res) => {
  try {
    const newRef = db.ref(`products/${req.params.productId}/reviews`).push();
    await newRef.set(req.body);
    res.status(201).json({ id: newRef.key, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:productId/reviews/:reviewId', async (req, res) => {
  try {
    await db.ref(`products/${req.params.productId}/reviews/${req.params.reviewId}`).remove();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- USERS ---
app.get('/api/users/:id', async (req, res) => {
  try {
    const snapshot = await db.ref(`users/${req.params.id}`).once('value');
    res.json(snapshot.val() || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    await db.ref(`users/${req.params.id}`).update(req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
