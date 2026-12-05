const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Incident = require('../models/incident');
const { requireApiAuth } = require('../middleware/requireAuth');

// Retrieve a single incident by ID so the edit form can load its details
router.get('/:id', requireApiAuth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'Invalid incident ID.' });
    }

    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ message: 'Incident not found.' });
        }
        return res.status(200).json(incident);
    } catch (error) {
        console.error('Incident lookup failed:', error.name);
        return res.status(500).json({ message: 'Unable to load the incident right now.' });
    }
});

// Update an existing incident report and allow changing status (Open / Closed)
router.put('/:id', requireApiAuth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'Invalid incident ID.' });
    }

    const body = req.body || {};

    if (
        typeof body.title !== 'string' ||
        typeof body.category !== 'string' ||
        typeof body.description !== 'string' ||
        typeof body.severity !== 'string' ||
        typeof body.status !== 'string'
    ) {
        return res.status(400).json({
            message: 'Please provide information in all five fields as text.'
        });
    }

    try {
        const updatedIncident = await Incident.findByIdAndUpdate(
            req.params.id,
            {
                title: body.title,
                category: body.category,
                description: body.description,
                severity: body.severity,
                status: body.status
            },
            { new: true, runValidators: true }
        );

        if (!updatedIncident) {
            return res.status(404).json({ message: 'Incident not found.' });
        }

        return res.status(200).json({
            message: 'Incident updated successfully.',
            incident: updatedIncident
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(
                fieldError => fieldError.message
            );
            return res.status(400).json({
                message: messages.join(' ')
            });
        }

        console.error('Incident update failed:', error.name);
        return res.status(500).json({
            message: 'Unable to update the incident right now.'
        });
    }
});

module.exports = router;
