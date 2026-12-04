const express = require('express');
const passport = require('../config/passport');
const User = require ('../models/user')
const router=express.Router();

//Read text fields safely
function readText(value) {
    return typeof value === 'string'? value.trim(): '';
}
function validEmail(email){
    return(
        email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
}

// GET--> Display registration
router.get("/register",(req,res)=>{
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.render('reqister',{
        title:'Register',
        error:'',
        user:{fullName: '',email:''}
    });
});

//POST -->> Create an account
router.get("/register",(req,res)=>{
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    const fullName = readText(req.body.fullName);
    const email = readText(req.body.email).toLowerCase();

    // Won't trim of the password as spaces are intentional
    const password= typeof req.body.password === 'string'? req.body.password: '';
    const confirmPassword= typeof req.body.confirmPassword === 'string'? req.body.confirmPassword: '';

    const user={fullName, email};
    function showError(status, message) {
      return res.status(status).render('register', {
          title: 'Register',error: message,user
    });
   }
    if (!fullName || fullName.length > 80) {
    return showError(
      422,'Enter a full name of 1–80 characters.'
    );
  }
  if (!validEmail(email)) {
    return showError(422, 'Enter a valid email address.');
  }
  if (password.length < 12 || password.length > 128) {
    return showError(
      422,
      'Password must contain between 12 and 128 characters.'
    );
  }
  if (password !== confirmPassword) {
    return showError(422, 'Passwords do not match.');
  }
//hash the passwd and save the account to mongoDB
try {await User.register(
    new User({fullNmae, email}),password
);
   res.redirect(303, '/login?registered=1');
  } catch (error) {
    if (
      error.name === 'UserExistsError' ||
      error.code === 11000
    ) {
      return showError(
        409,
        'An account with this email already exists.'
      );
    }

    if (error.name === 'ValidationError') {
      return showError(
        422,
        'Check your name and email and try again.'
      );
    }
    next(error);
  }
});

// GET --> display login
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect('/dashboard');
  }
  res.render('login', {
    title: 'Login',
    error: '',
    email: '',
    registered: req.query.registered === '1'
  });
});

//POST --> Authenticate the user
router.get("/register",(req,res)=>{
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    const email = readText(req.body.email).toLowerCase();
    const password= typeof req.body.password === 'string'? req.body.password: '';

    function showLoginError() {
    return res.status(401).render('login', {
      title: 'Login',
      error: 'Invalid email or password.',
      email,
      registered: false
    });
  }
  if (
    !validEmail(email) ||
    !password ||
    password.length > 128
  ) {
    return showLoginError();
  }
  //passport reads these fields from the submitted form.
  req.body.email = email;
  passport.authenticate('local', (error, user) => {
    if (error) {
      return next(error);
    }
    if (!user){
        return showLoginError();
    }
    //establish the authenticated session
    req.logIn(user,(loginError)=>{
        if (loginError){
            return next(loginError);
        }
        req.session.save((saveError) =>{
            if (saveError) {
                return next(saveError);
            }
            res.redirect(303,'/dashboard');
        });
    });
  })(req,res,next);
});

//POST: log out and remove the session
router.post('/logout', (req, res, next) => {
  req.logout((logoutError) => {
    if (logoutError) {
      return next(logoutError);
    }
    req.session.destroy((sessionError) => {
      if (sessionError) {
        return next(sessionError);
      }
      res.clearCookie('cybertrack.sid', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      });
      res.redirect(303, '/login');
    });
  });
});
module.exports = router;
