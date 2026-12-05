const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Incident = require('../models/incident');
const { requireApiAuth } = require('../middleware/requireAuth');

// Delete an existing incident report from MongoDB (protected endpoint)
router.delete('/:id', requireApiAuth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'Invalid incident ID.' });
    }

    try {
        const deletedIncident = await Incident.findByIdAndDelete(req.params.id);

        if (!deletedIncident) {
            return res.status(404).json({ message: 'Incident not found.' });
        }

        return res.status(200).json({
            message: 'Incident deleted successfully.'
        });
    } catch (error) {
        console.error('Incident deletion failed:', error.name);
        return res.status(500).json({
            message: 'Unable to delete the incident right now.'
        });
    }
});

module.exports = router;
