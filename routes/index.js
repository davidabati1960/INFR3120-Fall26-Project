var express = require('express');
var router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const Incident = require('../models/incident');

/* GET home page. */
router.get('/home', function(req, res, next) {
  res.redirect('/');
});

/* GET incident page. */
router.get('/incident', function(req, res, next) {
  res.render('incident', { title: 'Report Incident' });
});
/* David's code for protected edit incident page. */
router.get('/incident/edit/:id', requireAuth, async function(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.redirect('/dashboard');
    }
    res.render('edit_incident', {
      title: 'Edit Incident',
      incident: incident
    });
  } catch (err) {
    res.redirect('/dashboard');
  }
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


