require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const movieRoutes = require('./routes/movieRoutes');
const rentalRoutes = require('./routes/rentalRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const production = process.env.NODE_ENV === 'production';
const origins = new Set(
  (process.env.CLIENT_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
);
if (!production) {
  origins.add('http://localhost:4200');
  origins.add('http://127.0.0.1:4200');
}
if (production && origins.size === 0) {
  throw new Error('CLIENT_ORIGINS must be configured in production');
}
// Set only after verifying the hosting provider's proxy topology.
if (production && process.env.TRUST_PROXY_HOPS) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);
  if (!Number.isInteger(hops) || hops < 1 || hops > 5) {
    throw new Error('Invalid TRUST_PROXY_HOPS');
  }
  app.set('trust proxy', hops);
}

app.disable('x-powered-by');
app.use(helmet({ strictTransportSecurity: production ? undefined : false }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || origins.has(origin)) return callback(null, true);
    return callback(Object.assign(new Error('Origin not allowed'), { status: 403 }));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  limit: 180,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again shortly.' }
}));
app.use(express.json({ limit: '32kb' }));
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' }
});
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/rentals', rentalRoutes);
app.get('/', (req, res) => res.json({ message: 'Movie Rental API is running' }));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = [400, 403, 413, 415].includes(err.status) ? err.status : 500;
  if (status === 500) console.error('Request error:', err.name);
  res.status(status).json({ message: ({
    400: 'Invalid request body', 403: 'Origin not allowed',
    413: 'Request body too large', 415: 'Unsupported request encoding'
  })[status] || 'Server error' });
});
module.exports = app;
