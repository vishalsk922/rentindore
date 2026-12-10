require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectDB, isUsingMemoryDb } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');
const { importListingsFromCsv } = require('./utils/csvImporter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const matchRoutes = require('./routes/match');
const favoriteRoutes = require('./routes/favorites');
const reviewRoutes = require('./routes/reviews');
const visitRoutes = require('./routes/visits');
const adminRoutes = require('./routes/admin');

const app = express();

// Security & logging middleware
app.use(helmet());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// CORS configuration allowing CLIENT_URL and localhost
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(null, true); // permissive fallback for demo reliability if custom preview domain
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'RentIndore API',
    tagline: 'Find. Match. Rent. in Indore',
    health: '/api/health',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/admin', adminRoutes);

// 404 & Central error handler
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    // If running with in-memory fallback for local dev/demo, ensure sample + CSV data is loaded
    if (isUsingMemoryDb()) {
      await seedDatabase({ clearExisting: false, silent: false });
      await importListingsFromCsv({ allowLiveGeocode: false, silent: false });
    }

    app.listen(PORT, () => {
      console.log(`RentIndore API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
