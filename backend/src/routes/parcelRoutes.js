const crypto = require('crypto');
const express = require('express');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const asyncHandler = require('../middleware/asyncHandler');
const calculateCharge = require('../utils/charge');
const { nextParcelStatus } = require('../utils/parcelStatus');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

function createTrackingId() {
  return `SP-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(async (req, res) => {
  const hub = await Hub.findOne({ _id: req.body.originHubId, isOperational: true });
  if (!hub) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }
  const parcel = await Parcel.create({
    trackingId: createTrackingId(),
    customerId: req.user.id,
    originHubId: hub.id,
    destinationCity: req.body.destinationCity,
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
    charge: calculateCharge(req.body.weightKg, req.body.serviceType)
  });
  const responseParcel = await parcel.populate('originHubId', 'name city');
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity
  });
  return res.status(201).json({ success: true, data: responseParcel });
}));

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
    .lean();
  return res.status(200).json({ success: true, data: parcels });
}));

router.patch('/:id/cancel', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }
  parcel.status = 'cancelled';
  await parcel.save();
  return res.status(200).json({ success: true, data: parcel });
}));

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
  const expectedStatus = nextParcelStatus(parcel.status);
  if (!expectedStatus || req.body.status !== expectedStatus) {
    return res.status(400).json({
      success: false,
      message: `Parcel status can only move to ${expectedStatus || 'no further status'}`
    });
  }
  parcel.status = expectedStatus;
  await parcel.save();
  return res.status(200).json({ success: true, data: parcel });
}));

module.exports = router;
