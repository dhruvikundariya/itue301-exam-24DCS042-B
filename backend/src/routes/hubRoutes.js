const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../middleware/asyncHandler');
const parcelEvents = require('../events/parcelEvents');
const { getHubs, setHubs } = require('../cache/hubsCache');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  const cachedHubs = getHubs();
  if (cachedHubs) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: cachedHubs });
  }
  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
  setHubs(hubs);
  res.set('X-Cache', 'MISS');
  return res.status(200).json({ success: true, data: hubs });
}));

router.patch('/:id', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
  hub.isOperational = typeof req.body.isOperational === 'boolean'
    ? req.body.isOperational
    : !hub.isOperational;
  await hub.save();
  parcelEvents.emit('hubs-updated');
  return res.status(200).json({ success: true, data: hub });
}));

module.exports = router;
