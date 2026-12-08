const test = require('node:test');
const assert = require('node:assert/strict');
const calculateCharge = require('../src/utils/charge');
const { nextParcelStatus } = require('../src/utils/parcelStatus');

test('calculates standard and express charges using the server-side rate', () => {
  assert.equal(calculateCharge(2, 'standard'), 90);
  assert.equal(calculateCharge(2, 'express'), 135);
});

test('parcel statuses advance in order and stop after delivery or cancellation', () => {
  assert.equal(nextParcelStatus('booked'), 'in-transit');
  assert.equal(nextParcelStatus('in-transit'), 'out-for-delivery');
  assert.equal(nextParcelStatus('out-for-delivery'), 'delivered');
  assert.equal(nextParcelStatus('delivered'), null);
  assert.equal(nextParcelStatus('cancelled'), null);
});
