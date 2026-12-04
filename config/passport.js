const passport = require('passport');
const User = require('../models/user');

// Check the submitted email and password.
passport.use(User.createStrategy());

// Store the user's ID in the login session.
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Load the user when an authenticated session makes another request.
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id)
      .select('_id fullName email');

    done(null, user || false);
  } catch (error) {
    done(error);
  }
});

module.exports = passport;