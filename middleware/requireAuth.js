//Protect pages; send logged-out visitors to login
function requireAuth(req,res,next){
    if (req.isAuthenticated()) {
        return next();
    }
  res.redirect('/login');
}
//protects an API endpoint called by Angular : return as an authentication error
function requireApiAuth(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({
    message:'Please log in to perform this action'

  });
}
module.exports={requireAuth,requireApiAuth};