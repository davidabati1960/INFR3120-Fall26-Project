const createError = require('http-errors');
const express = require('express');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const MongoStore = require('connect-mongo');

// Load the existing environment file
require('dotenv').config({
  path: path.join(__dirname, '.env')
});

// Check required environment variables
if (!process.env.MONGODB_URL) {
  throw new Error('MONGODB_URL is missing.');
}

if (
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length < 32
) {
  throw new Error(
    'SESSION_SECRET must contain at least 32 characters.'
  );
}

const passport = require('./passport');
const authRouter = require('../routes/auth');
const indexRouter = require('../routes/index');
const usersRouter = require('../routes/users');
const createIncidentRouter = require('../routes/createIncident');
const getIncidentsRouter = require('../routes/getIncidents');
const updateIncidentRouter = require('../routes/updateIncident');
const deleteIncidentRouter = require('../routes/deleteIncident');

const app = express();

const frontendUrl = (process.env.FRONTEND_URL || '')
  .trim()
  .replace(/\/$/, '');

const isProduction = process.env.NODE_ENV === 'production';

// Trust Render's reverse proxy
if (isProduction) {
  app.set('trust proxy', 1);
}

// CORS configuration
const allowedOrigins = [
  frontendUrl,
  'http://localhost:4200'
].filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization'
    );
    res.setHeader('Vary', 'Origin');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// View engine setup
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(cookieParser());

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use(
  '/bootstrap',
  express.static(
    path.join(__dirname, '..', 'node_modules', 'bootstrap')
  )
);

app.use(
  '/@fortawesome/fontawesome-free',
  express.static(
    path.join(
      __dirname,
      '..',
      'node_modules',
      '@fortawesome',
      'fontawesome-free'
    )
  )
);

// Store login sessions in MongoDB
const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URL,
  dbName: 'cybertrack',
  collectionName: 'sessions'
});

sessionStore.on('error', (error) => {
  console.error('MongoDB session store error:', error.message);
});

// Session configuration
app.use(session({
  name: 'cybertrack.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/'
  }
}));

// Enable Passport and restore login sessions
app.use(passport.initialize());
app.use(passport.session());

// Make the user available in all EJS pages
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.set('Cache-Control', 'no-store');
  next();
});

// API routes
app.use('/api/auth', authRouter);
app.use('/api/incidents', createIncidentRouter);
app.use('/api/incidents', getIncidentsRouter);
app.use('/api/incidents', updateIncidentRouter);
app.use('/api/incidents', deleteIncidentRouter);

// Return JSON for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'API endpoint not found.'
  });
});

// Serve the Angular frontend if it is built into this application
const clientDirectory = path.join(
  __dirname,
  '..',
  'client',
  'dist',
  'client',
  'browser'
);

const clientIndex = path.join(clientDirectory, 'index.html');

app.use(express.static(clientDirectory, { index: false }));

app.get('/home', (req, res) => res.redirect('/'));

// Frontend routes
app.get(
  [
    '/',
    '/login',
    '/register',
    '/dashboard',
    '/incident',
    '/incident/edit/:id'
  ],
  (req, res) => {
    if (fs.existsSync(clientIndex)) {
      return res.sendFile(clientIndex);
    }

    if (frontendUrl) {
      return res.redirect(`${frontendUrl}${req.path}`);
    }

    return res.status(503).send('Frontend is not deployed yet.');
  }
);

// Existing EJS routes
app.use('/users', usersRouter);
app.use('/', indexRouter);

// Handle 404 errors
app.use((req, res, next) => {
  next(createError(404));
});

// Error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || 500;

  const message =
    status < 500
      ? err.message
      : 'Something went wrong. Please try again.';

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ message });
  }

  res.locals.message = message;

  res.locals.error =
    app.get('env') === 'development' ? err : {};

  res.status(status);

  res.render('error', { title: 'Error' });
});

module.exports = app;