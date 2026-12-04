const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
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
){ 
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

const app = express();

//enable only if deployment has one trusted proxy hop
if (process.env.TRUST_PROXY ==="1"){
  app.set('trust proxy',1);
}
// view engine setup
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.static(path.join(__dirname, '..','node_modules')));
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
app.use('/api/incidents', createIncidentRouter);
app.use('/api/incidents', getIncidentsRouter);
app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/users', usersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error', { title: 'error' });
});

module.exports = app;
