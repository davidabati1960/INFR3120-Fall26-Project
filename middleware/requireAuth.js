//Protect pages; send logged-out visitors to login
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}
//protect API routes : return as an authentication error
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({
    message:'Please log in to perform this action'

  });
}
module.exports={requireAuth,requireApiAuth};