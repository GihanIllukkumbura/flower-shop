require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const DEFAULT_PORT = 5000;
const PORT = Number.parseInt(process.env.PORT, 10) || DEFAULT_PORT;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', routes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'API running', timestamp: new Date() }));

// Seed endpoint
app.post('/api/seed', require('./controllers/seedController').seed);

// Serve customer frontend (default)
app.use(express.static(path.join(__dirname, '..', 'customer-frontend')));
// Backward-compatible aliases (some client links/redirects use these at the root)
app.get('/signin.html', (req, res) => res.sendFile(path.join(__dirname, '..', 'customer-frontend', 'pages', 'signin.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, '..', 'customer-frontend', 'pages', 'register.html')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '..', 'customer-frontend', 'index.html')));

// Serve admin frontend
app.use('/admin', express.static(path.join(__dirname, '..', 'admin-frontend')));
app.get('/admin*', (req, res) => res.sendFile(path.join(__dirname, '..', 'admin-frontend', 'index.html')));

// Serve seller frontend
app.use('/seller', express.static(path.join(__dirname, '..', 'seller-frontend')));
app.get('/seller*', (req, res) => res.sendFile(path.join(__dirname, '..', 'seller-frontend', 'index.html')));

// Error handler
app.use(errorHandler);

let server = app.listen(PORT, () => {
  console.log(`🌸 FlowerShop Backend running on http://localhost:${PORT}`);
  console.log(`   Customer: http://localhost:${PORT}`);
  console.log(`   Admin:    http://localhost:${PORT}/admin`);
  console.log(`   Seller:   http://localhost:${PORT}/seller`);
});

function attachPortFallback(serverInstance, port, remainingRetries = 10) {
  serverInstance.on('error', (err) => {
    if (!err || err.code !== 'EADDRINUSE') {
      console.error('Server failed to start:', err);
      process.exit(1);
    }

    if (remainingRetries <= 0) {
      console.error(`Port ${port} is already in use. Set PORT in backend/.env (or your shell) and try again.`);
      process.exit(1);
    }

    const nextPort = port + 1;
    console.warn(`Port ${port} is already in use. Trying ${nextPort}...`);

    server = app.listen(nextPort, () => {
      console.log(`FlowerShop Backend running on http://localhost:${nextPort}`);
      console.log(`Customer: http://localhost:${nextPort}`);
      console.log(`Admin:    http://localhost:${nextPort}/admin`);
      console.log(`Seller:   http://localhost:${nextPort}/seller`);
    });

    attachPortFallback(server, nextPort, remainingRetries - 1);
  });
}

attachPortFallback(server, PORT);

module.exports = app;
