const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session=require('express-session');
const MongoStore=require('connect-mongo');

//load the existing env file
require('dotenv').config({
  path: path.join(__dirname,'.env')
});

if (!process.env.MONGODB_URL) {
  throw new Error('MongoDB_URL is missing from config/.env');
}

if(
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length<32
) { 
  throw new Error(
    'SESSION_SECRET must contain at leaast 32 characters.'
  );
}
const passport =require('./passport');
const authRouter = require('../routes/auth');
const indexRouter = require('../routes/index');
const usersRouter = require('../routes/users');
const createIncidentRouter = require('../routes/createIncident');
const getIncidentsRouter = require('../routes/getIncidents');
const { config } = require('dotenv');

const app = express();
const frontendUrl=process.env.FRONTEND_URL || 'http://localhost:4200';

//enable only if deployment has one trusted proxy hop
if (process.env.TRUST_PROXY ==="1"){
  app.set('trust proxy',1);
}
// view engine setup
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json({limit:'20kb'}));
app.use(express.urlencoded({ extended: false, limit:'20kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/bootstrap',express.static(path.join(__dirname, '..','node_modules','bootstrap')));
app.use('/@fortawesome/fontawesome-free',express.static(path.join(__dirname, '..','node_modules','@fortawesome','fortawesome-free')));

//store login sessions in MongoDB
const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URL,
  dbName: 'cybertrack',
  collectionName: 'sessions'
});
sessionStore.on('error', () => {
  console.error('MongoDB session store error.');
});

app.use(session({
  name: 'cybertrack.sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/'
  }
}));

//enable passport n restore login sessions
app.use(passport.initialize());
app.use(passport.session());
// make the user  available in all EJS pages
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.set('Cache-Control','no-store');
  next();
});
app.use('/api/auth', authRouter);
app.use('/api/incidents', createIncidentRouter);
app.use('/api/incidents', getIncidentsRouter);
app.use('/api/incidents', createIncidentRouter);
app.use('/api/incidents', getIncidentsRouter);

// Return JSON for unknown API endpoints.
app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'API endpoint not found.'
  });
});

// Send old login/register page links to Angular.
app.get('/login', (req, res) => {
  res.redirect(`${frontendUrl}/login`);
});

app.get('/register', (req, res) => {
  res.redirect(`${frontendUrl}/register`);
});

app.use('/users', usersRouter);
app.use('/', indexRouter);
app.use((req, res, next) => {
  next(createError(404));
});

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