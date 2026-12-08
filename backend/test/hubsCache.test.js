const test = require('node:test');
const assert = require('node:assert/strict');
const hubsCache = require('../src/cache/hubsCache');

test('hub cache returns entries until expiry and supports invalidation', (context) => {
  const originalNow = Date.now;
  let now = 1000;
  Date.now = () => now;
  context.after(() => {
    Date.now = originalNow;
    hubsCache.invalidateHubs();
  });

  assert.equal(hubsCache.getHubs(), null);
  const hubs = [{ name: 'Central Hub' }];
  hubsCache.setHubs(hubs);
  assert.deepEqual(hubsCache.getHubs(), hubs);

  now += hubsCache.HUBS_TTL_MS;
  assert.equal(hubsCache.getHubs(), null);

  hubsCache.setHubs(hubs);
  hubsCache.invalidateHubs();
  assert.equal(hubsCache.getHubs(), null);
});
