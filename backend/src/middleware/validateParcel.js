const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

function validateParcel(req, res, next) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { originHubId, destinationCity, weightKg, serviceType } = body;
  const numericWeight = Number(weightKg);
  const errors = [];

  if (typeof originHubId !== 'string' || !originHubId.trim()) errors.push('originHubId is required');
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity is required');
  if (weightKg === '' || weightKg === null || weightKg === undefined
      || !Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
    errors.push('weightKg must be a number between 0.1 and 30');
  }
  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) errors.push('serviceType must be standard or express');

  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Invalid parcel details', errors });
  }
  req.body = { ...body, weightKg: numericWeight, destinationCity: destinationCity.trim() };
  return next();
}

module.exports = validateParcel;
