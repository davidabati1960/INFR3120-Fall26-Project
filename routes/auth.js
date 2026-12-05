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
// GET--> chceks whether the browser already has a login session
router.get('/me',(req,res)=>{
    res.json({
        user:req.isAuthenticated()? publicUser(req.user):null
    });
});

//POST -->> Create an account
router.post('/register', async (req, res, next) => {
    if (req.isAuthenticated()) {
        return res.status(409).json({
            message:'Log out before creating another account.'
        });
    }
    const fullName = readText(req.body.fullName);
    const email = readText(req.body.email).toLowerCase();

    // Won't trim of the password as spaces are intentional
    const password= typeof req.body.password === 'string'? req.body.password: '';
    const confirmPassword= typeof req.body.confirmPassword === 'string'? req.body.confirmPassword: '';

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
try {
    await User.register(
     new User({fullNmae, email}),password
);
   res.status(201).json({
    message: 'Account created. Please log in.'
});
} catch(error) {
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

//POST --> Authenticate the user
router.post('/login', (req, res, next) => {
  const email = readText(req.body.email).toLowerCase();
  const password =
    typeof req.body.password === 'string'
      ? req.body.password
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
  req.body.email = email;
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
