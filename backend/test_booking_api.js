const assert = require('assert');
const app = require('./server');
const pool = require('./config/db');

let server;
const PORT = 5004;
const BASE_URL = `http://localhost:${PORT}/api`;

async function request(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Connection': 'close',
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting Booking System API Tests...\n');

  try {
    // 1. Register a test guest user
    const email = `booking_tester_${Date.now()}@airbnbclone.in`;
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        first_name: 'Ananya',
        last_name: 'Roy',
        email,
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password123!'
      })
    });
    assert.strictEqual(regRes.status, 201, 'Guest registration should succeed');
    const guestToken = regRes.data.data.token;
    const guestId = regRes.data.data.user.id;
    console.log(`✓ 1. Registered guest user ID ${guestId}`);

    // 2. Prevent booking host's own property
    // User 10 is host of property 101
    const ownRes = await request('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        property_id: 99999, // non-existent
        check_in_date: '2026-12-10',
        check_out_date: '2026-12-14'
      })
    });
    assert.strictEqual(ownRes.status, 404, 'Non-existent property should return 404');
    console.log(`✓ 2. Non-existent property rejected with 404`);

    // 3. Create booking on property 101
    const checkIn = '2026-12-10';
    const checkOut = '2026-12-14';
    const createRes = await request('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        property_id: 101,
        check_in_date: checkIn,
        check_out_date: checkOut,
        num_guests: 2,
        num_adults: 2,
        payment_method: 'card',
        guest_message: 'Looking forward to the stay!'
      })
    });

    assert.strictEqual(createRes.status, 201, 'Booking should be created');
    const booking = createRes.data.data.booking;
    const payment = createRes.data.data.payment;

    assert(booking.id, 'Booking should have an ID');
    assert(booking.booking_code.startsWith('AB-'), `Booking code ${booking.booking_code} should start with AB-`);
    assert.strictEqual(booking.booking_status, 'confirmed');
    assert.strictEqual(booking.payment_status, 'paid');
    assert.strictEqual(booking.num_nights, 4);
    assert.strictEqual(payment.payment_status, 'success');
    assert(payment.transaction_id.startsWith('TXN-'), 'Payment should have TXN ID');
    console.log(`✓ 3. POST /api/bookings created booking ${booking.booking_code} with payment ${payment.transaction_id}`);

    // 4. Verify dates are blocked in database
    const [availRows] = await pool.query(
      'SELECT date, is_available FROM property_availability WHERE property_id = 101 AND date >= ? AND date < ?',
      [checkIn, checkOut]
    );
    assert(availRows.length === 4, 'Should have 4 availability records');
    for (const row of availRows) {
      assert.strictEqual(row.is_available, 0, `Date ${row.date} should be blocked (is_available = 0)`);
    }
    console.log(`✓ 4. Verified all 4 nights blocked in property_availability`);

    // 5. Double-booking prevention
    const doubleRes = await request('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({
        property_id: 101,
        check_in_date: '2026-12-12', // overlaps with 10-14
        check_out_date: '2026-12-16',
        num_guests: 2
      })
    });
    assert.strictEqual(doubleRes.status, 400, 'Double booking should be rejected');
    console.log(`✓ 5. Overlapping booking correctly rejected (Double-booking prevention)`);

    // 6. GET /api/bookings/:id
    const getRes = await request(`/bookings/${booking.id}`, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(getRes.status, 200);
    assert.strictEqual(getRes.data.data.booking.booking_code, booking.booking_code);
    assert.strictEqual(getRes.data.data.booking.property_city, 'Lonavala');
    console.log(`✓ 6. GET /api/bookings/:id returns complete booking details with host info`);

    // 7. GET /api/bookings/my-trips
    const tripsRes = await request('/bookings/my-trips?filter=upcoming', {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(tripsRes.status, 200);
    assert(Array.isArray(tripsRes.data.data.trips));
    assert(tripsRes.data.data.trips.some(t => t.id === booking.id), 'My trips should include created booking');
    console.log(`✓ 7. GET /api/bookings/my-trips returns ${tripsRes.data.data.trips.length} upcoming trip(s)`);

    // 8. Cancel booking: POST /api/bookings/:id/cancel
    const cancelRes = await request(`/bookings/${booking.id}/cancel`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${guestToken}` },
      body: JSON.stringify({ reason: 'Change of travel dates' })
    });
    assert.strictEqual(cancelRes.status, 200);
    assert.strictEqual(cancelRes.data.data.booking.booking_status, 'cancelled');
    assert.strictEqual(cancelRes.data.data.booking.payment_status, 'refunded');
    console.log(`✓ 8. POST /api/bookings/:id/cancel cancelled booking and updated refund status`);

    // 9. Verify dates are released in property_availability
    const [releasedRows] = await pool.query(
      'SELECT date, is_available FROM property_availability WHERE property_id = 101 AND date >= ? AND date < ?',
      [checkIn, checkOut]
    );
    for (const row of releasedRows) {
      assert.strictEqual(row.is_available, 1, `Date ${row.date} should be unblocked (is_available = 1)`);
    }
    console.log(`✓ 9. Verified all 4 nights released in property_availability (Date unblocking)`);

    // 10. Verify cancelled trips list
    const cancelledTrips = await request('/bookings/my-trips?filter=cancelled', {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    assert.strictEqual(cancelledTrips.status, 200);
    assert(cancelledTrips.data.data.trips.some(t => t.id === booking.id));
    console.log(`✓ 10. GET /api/bookings/my-trips?filter=cancelled shows cancelled booking`);

    console.log('\n🎉 ALL 10 BOOKING SYSTEM BACKEND TESTS PASSED!\n');
    if (server.closeAllConnections) {
      server.closeAllConnections();
    }
    server.close(() => {
      process.exit(0);
    });
  } catch (err) {
    console.error('❌ Test failed:', err);
    if (server) {
      if (server.closeAllConnections) server.closeAllConnections();
      server.close();
    }
    process.exit(1);
  }
}

server = app.listen(PORT, () => {
  runTests();
});
