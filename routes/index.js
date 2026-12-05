var express = require('express');
var router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');

/* GET home page. */
router.get('/home', function(req, res, next) {
  res.redirect('/');
});

/* GET incident page. */
router.get('/incident', function(req, res, next) {
  res.render('incident', { title: 'Report Incident' });
});
/* David's code for protected edit incident page. */
/* GET protected edit incident page. */
router.get('/incident/edit/:id', requireAuth, function(req, res, next) {
  res.render('edit_incident', {
    title: 'Edit Incident',
    incidentId: req.params.id
  });
});

/* GET incident dashboard. */
router.get('/dashboard', function(req, res, next) {
  res.render('dashboard', { title: 'Incident Dashboard' });
});

/* GET 404 page. */
router.use(function(req, res) {
  res.status(404).render('error', { title: 'Page Not Found' });
});

module.exports = router;


