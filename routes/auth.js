const express = require('express');
const passport = require('../config/passport');
const User = require ('../models/user')
const router=express.Router();

//Read text fields safely
function readText(value) {
    return typeof value === 'string'? value.trim(): ''; 
}
function publicUser(user){
    return {id:user.id, fullName:user.fullName,email: user.email};
}
function validEmail(email){
    return(email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}
// GET--> chceks whether the browser already has a login session
router.get('/me',(req,res)=>{
    res.json({
        user:req.isAuthenticated()? publicUser(req.user):null
    });
});

//POST -->> Create an account
router.post('/register', async (req, res, next) => {
  function showError(status, message) {
    return res.status(status).json({ message });
  }
  if (req.isAuthenticated()) {
    return showError(
      409,
      'Log out before creating another account.'
    );
  }

  const body = req.body || {};
  const fullName = readText(body.fullName);
  const email = readText(body.email).toLowerCase();

  const password =
    typeof body.password === 'string' ? body.password : '';

  const confirmPassword =
    typeof body.confirmPassword === 'string'
      ? body.confirmPassword
      : '';

  if (!fullName || fullName.length > 80) {
    return showError(
      422,
      'Enter a full name of 1–80 characters.'
    );
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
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

  try {
    await User.register(
      new User({ fullName, email }),
      password
    );

    return res.status(201).json({
      message: 'Account created. Please log in.'
    });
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

    return next(error);
  }
});
//POST --> Authenticate the user
router.post('/login', (req, res, next) => {
  const body = req.body || {};
  const email = readText(body.email).toLowerCase();
  const password =
    typeof body.password === 'string'
      ? body.password
      : '';
  if (
    !email ||
    email.length > 254 ||
    !password ||
    password.length > 128
  ) {
    return res.status(401).json({
      message: 'Invalid email or password.'
    });
 }
  //passport reads these fields from the submitted form.
  req.body = { ...body, email };
  passport.authenticate('local', (error, user) => {
    if (error) {
      return next(error);
    }
    if (!user){
        return res.status(401).json({
            message: 'Invalid email or password.'
        });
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
            res.json({user: publicUser(user)});
        });
    });
  })(req,res,next);
});

//POST: log out (ending the login session) and remove the session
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
      res.json({ message: 'Logged out successfully.'});
    });
  });
});
module.exports = router;
