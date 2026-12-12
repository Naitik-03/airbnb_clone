const http = require('http');
const app = require('./server');

const TEST_PORT = 5007;

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: TEST_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Connection': 'close',
        ...(payload && { 'Content-Length': Buffer.byteLength(payload) }),
        ...(token && { Authorization: `Bearer ${token}` })
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  }
}

async function runTests() {
  const server = app.listen(TEST_PORT, async () => {
    console.log(`\n🧪 Starting Sprint 8 (Host Dashboard & Earnings) API Tests on port ${TEST_PORT}...\n`);

    try {
      // 1. Authenticate Host User (Rajesh, ID 10)
      const loginRes = await makeRequest('POST', '/api/auth/login', {
        email: 'rajesh.host@airbnbclone.in',
        password: 'Password123!'
      });
      assert(loginRes.status === 200, 'Host login should succeed');
      const hostToken = loginRes.data.data.token;
      console.log('✓ 1. Host user authenticated with JWT');

      // 2. GET /api/host/stats
      const statsRes = await makeRequest('GET', '/api/host/stats', null, hostToken);
      assert(statsRes.status === 200, 'GET /api/host/stats should succeed');
      assert(statsRes.data.data.stats !== undefined, 'Stats object must be returned');
      assert(statsRes.data.data.stats.total_listings >= 1, 'Host should have at least 1 listing');
      console.log(`✓ 2. GET /api/host/stats verified (Total listings: ${statsRes.data.data.stats.total_listings}, Rating: ${statsRes.data.data.stats.avg_rating})`);

      // 3. GET /api/host/earnings
      const earningsRes = await makeRequest('GET', '/api/host/earnings?year=2026', null, hostToken);
      assert(earningsRes.status === 200, 'GET /api/host/earnings should succeed');
      assert(Array.isArray(earningsRes.data.data.monthly), 'Monthly earnings must be an array');
      assert(earningsRes.data.data.monthly.length === 12, 'Must return 12 months');
      console.log(`✓ 3. GET /api/host/earnings verified (12 months breakdown for 2026)`);

      // 4. GET /api/host/reservations
      const resvRes = await makeRequest('GET', '/api/host/reservations?status=all', null, hostToken);
      assert(resvRes.status === 200, 'GET /api/host/reservations should succeed');
      assert(Array.isArray(resvRes.data.data.reservations), 'Reservations must be an array');
      console.log(`✓ 4. GET /api/host/reservations returned ${resvRes.data.data.count} reservations`);

      // 5. GET /api/host/calendar/:propertyId
      const calendarRes = await makeRequest('GET', '/api/host/calendar/101', null, hostToken);
      assert(calendarRes.status === 200, 'GET /api/host/calendar/101 should succeed');
      assert(calendarRes.data.data.property.id === 101, 'Calendar property ID should match');
      console.log(`✓ 5. GET /api/host/calendar/101 returned availability and booking data`);

      // 6. POST /api/host/calendar/:propertyId/override (Custom price)
      const testDate = '2026-12-25';
      const overrideRes = await makeRequest(
        'POST',
        '/api/host/calendar/101/override',
        {
          date: testDate,
          is_available: true,
          custom_price: 35000.00
        },
        hostToken
      );
      assert(overrideRes.status === 200, 'Setting custom price override should succeed');
      console.log(`✓ 6. POST /api/host/calendar/101/override set custom price ₹35,000 for ${testDate}`);

      // 7. Verify override in calendar
      const calCheck = await makeRequest(
        'GET',
        `/api/host/calendar/101?startDate=${testDate}&endDate=${testDate}`,
        null,
        hostToken
      );
      assert(calCheck.status === 200, 'Calendar query should succeed');
      const foundOverride = calCheck.data.data.overrides.find((o) => o.date.startsWith(testDate));
      assert(foundOverride && foundOverride.custom_price === 35000, 'Custom price must match ₹35,000');
      console.log(`✓ 7. Verified custom price override persisted in calendar`);

      // 8. POST /api/host/calendar/:propertyId/batch-override (Block dates)
      const batchRes = await makeRequest(
        'POST',
        '/api/host/calendar/101/batch-override',
        {
          dates: ['2026-12-30', '2026-12-31'],
          is_available: false
        },
        hostToken
      );
      assert(batchRes.status === 200, 'Batch date block should succeed');
      assert(batchRes.data.data.updated_dates_count === 2, 'Should update 2 dates');
      console.log(`✓ 8. POST /api/host/calendar/101/batch-override successfully blocked dates`);

      // 9. PUT /api/host/listings/:propertyId/status (Toggle snooze/active)
      const snoozeRes = await makeRequest(
        'PUT',
        '/api/host/listings/101/status',
        { is_active: false },
        hostToken
      );
      assert(snoozeRes.status === 200, 'Listing snooze should succeed');
      assert(snoozeRes.data.data.is_active === false, 'Listing is_active should be false');

      const activateRes = await makeRequest(
        'PUT',
        '/api/host/listings/101/status',
        { is_active: true },
        hostToken
      );
      assert(activateRes.status === 200, 'Listing activate should succeed');
      assert(activateRes.data.data.is_active === true, 'Listing is_active should be true');
      console.log(`✓ 9. PUT /api/host/listings/101/status successfully toggled snooze and active`);

      // 10. GET /api/host/payouts
      const payoutsRes = await makeRequest('GET', '/api/host/payouts', null, hostToken);
      assert(payoutsRes.status === 200, 'GET /api/host/payouts should succeed');
      assert(payoutsRes.data.data.summary !== undefined, 'Summary object must be present');
      assert(Array.isArray(payoutsRes.data.data.payouts), 'Payouts list must be an array');
      console.log(`✓ 10. GET /api/host/payouts verified (Total paid out: ₹${payoutsRes.data.data.summary.total_paid_out})`);

      console.log('\n🎉 ALL 10 SPRINT 8 HOST BACKEND TESTS PASSED!\n');

      if (server.closeAllConnections) server.closeAllConnections();
      server.close(() => process.exit(0));
    } catch (err) {
      console.error('Test execution failed:', err);
      if (server.closeAllConnections) server.closeAllConnections();
      server.close(() => process.exit(1));
    }
  });
}

runTests();
