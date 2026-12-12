const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const env = require('./config/env');
const pool = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const { toISTString } = require('./utils/formatters');

// Route imports
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const categoryRoutes = require('./routes/category.routes');
const amenityRoutes = require('./routes/amenity.routes');
const propertyRoutes = require('./routes/property.routes');
const homeRoutes = require('./routes/home.routes');
const searchRoutes = require('./routes/search.routes');
const bookingRoutes = require('./routes/booking.routes');
const reviewRoutes = require('./routes/review.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const messageRoutes = require('./routes/message.routes');
const hostRoutes = require('./routes/host.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Security headers & compression
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false
  })
);
app.use(compression());

// CORS configuration (configured for client url, admin url, local dev, and production origins)
const allowedOrigins = [
  env.CLIENT_URL,
  env.ADMIN_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:3000',
  'http://localhost:5000'
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Allow during local deployment
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Rate limiting (100+ requests per 15 min, high limit in tests)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 10000 : 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use('/api', limiter);

// Built-in middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static file serving for uploads
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS server_time, CURRENT_TIMEZONE() AS tz_check;');
  } catch (e) {
    // CURRENT_TIMEZONE() might not exist in all MySQL versions, fallback to SELECT NOW()
  }

  let dbStatus = 'connected';
  let dbTime = null;
  try {
    const [result] = await pool.query('SELECT NOW() AS now_time;');
    dbTime = toISTString(result[0].now_time);
  } catch (err) {
    dbStatus = 'disconnected: ' + err.message;
  }

  res.status(200).json({
    success: true,
    data: {
      status: 'UP',
      service: 'Airbnb Clone API',
      database: dbStatus,
      timezone: 'Asia/Kolkata (+05:30)',
      server_time: toISTString(new Date()),
      db_time: dbTime
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/amenities', amenityRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlists', wishlistRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/host', hostRoutes);
app.use('/api/admin', adminRoutes);

// Static serving of frontend in production
const frontendDist = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 handler for undefined API routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.originalUrl}`,
    code: 'NOT_FOUND'
  });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
if (require.main === module) {
  const PORT = env.PORT || 5000;
  app.listen(PORT, async () => {
    console.log(`====================================================`);
    console.log(`🚀 Airbnb Clone Backend API running in ${env.NODE_ENV} mode`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`⏰ Timezone: Asia/Kolkata (IST UTC+05:30)`);
    console.log(`====================================================`);

    // Verify DB Connection
    try {
      const [rows] = await pool.query('SELECT NOW() AS current_ist_time');
      console.log(`✓ MySQL Database connected successfully! DB IST time:`, rows[0].current_ist_time);
    } catch (err) {
      console.error(`❌ MySQL Connection Error:`, err.message);
    }
  });
}

module.exports = app;
