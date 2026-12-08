const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler } = require('../src/middleware/errorHandler');

function responseRecorder() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('duplicate key errors return a structured conflict and message list', () => {
  const response = responseRecorder();
  errorHandler({ code: 11000 }, {}, response, assert.fail);
  assert.equal(response.statusCode, 409);
  assert.equal(response.body.success, false);
  assert.equal(response.body.errors.length, 1);
});

test('Mongoose validation and cast errors return safe 400 message lists', () => {
  const validationResponse = responseRecorder();
  errorHandler({
    name: 'ValidationError',
    errors: { email: { message: 'Email is required' } }
  }, {}, validationResponse, assert.fail);
  assert.equal(validationResponse.statusCode, 400);
  assert.deepEqual(validationResponse.body.errors, ['Email is required']);

  const castResponse = responseRecorder();
  errorHandler({ name: 'CastError', message: 'details should not be returned' }, {}, castResponse, assert.fail);
  assert.equal(castResponse.statusCode, 400);
  assert.deepEqual(castResponse.body.errors, ['A supplied identifier or value is invalid']);
});
