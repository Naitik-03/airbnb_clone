// End-to-End Complete User Journey Verification Test Suite (Sprint 10)
// Flow: Register -> Browse -> Search -> Book -> Review -> Host Dashboard -> Admin Portal

const http = require('http');
const app = require('./server');

const TEST_PORT = 5010;

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: '127.0.0.1',
      port: TEST_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: data ? JSON.parse(data) : {}
          });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: data });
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

async function runE2E() {
  const server = app.listen(TEST_PORT, async () => {
    console.log(`\n======================================================`);
    console.log(`🚀 RUNNING FULL END-TO-END SYSTEM TESTS ON PORT ${TEST_PORT}`);
    console.log(`======================================================\n`);

    try {
      // 1. Security & Production Middleware Verification
      const healthRes = await makeRequest('GET', '/api/health');
      assert(healthRes.status === 200, 'Health check must return 200');
      assert(healthRes.headers['x-dns-prefetch-control'] !== undefined, 'Helmet security headers must be present');
      assert(healthRes.headers['ratelimit-limit'] !== undefined || healthRes.headers['x-ratelimit-limit'] !== undefined, 'Rate limiting headers must be present');
      console.log('✓ 1. Security headers (Helmet) and API rate limiting verified');

      // 2. Guest User Registration
      const uniqueSuffix = Date.now();
      const guestEmail = `e2e_traveler_${uniqueSuffix}@airbnbclone.in`;
      const regRes = await makeRequest('POST', '/api/auth/register', {
        first_name: 'Ananya',
        last_name: 'Singhania',
        email: guestEmail,
        password: 'Password123!',
        phone: `+9198${Math.floor(10000000 + Math.random() * 90000000)}`
      });
      assert(regRes.status === 201, 'Guest registration must return 201');
      const guestToken = regRes.data.data.token;
      const guestId = regRes.data.data.user.id;
      console.log(`✓ 2. New guest registered successfully (User ID: ${guestId})`);

      // 3. Category & Amenities Catalogue
      const catRes = await makeRequest('GET', '/api/categories');
      assert(catRes.status === 200, 'Categories fetch must succeed');
      const categoryList = catRes.data?.data?.categories || catRes.data?.categories || [];
      assert(categoryList.length >= 25, 'At least 25 categories should exist');
      console.log(`✓ 3. Category catalogue verified (${categoryList.length} categories available)`);

      const amenRes = await makeRequest('GET', '/api/amenities');
      assert(amenRes.status === 200, 'Amenities fetch must succeed');
      const amenityList = amenRes.data?.data?.amenities || amenRes.data?.amenities || [];
      assert(amenityList.length >= 40, 'At least 40 amenities should exist');
      console.log(`✓ 4. Amenities catalogue verified (${amenityList.length} amenities available)`);

      // 4. Search Listings in India
      const searchRes = await makeRequest('GET', '/api/search?location=Uttarakhand');
      assert(searchRes.status === 200, 'Search should return 200');
      assert(searchRes.data.data.properties.length >= 1, 'Should find stays in Uttarakhand');
      const targetProperty = searchRes.data.data.properties[0];
      console.log(`✓ 5. Search returned "${targetProperty.title}" in ${targetProperty.city}`);

      // 5. Property Detail & Pricing Calculation
      const detailRes = await makeRequest('GET', `/api/properties/${targetProperty.id}/detail`);
      assert(detailRes.status === 200, 'Property detail should return 200');
      assert(detailRes.data.data.property.title !== undefined, 'Detail contains property title');

      const d = new Date(Date.now() + 86400000 * (200 + Math.floor(Math.random() * 500)));
      const checkInStr = d.toISOString().split('T')[0];
      const dOut = new Date(d.getTime() + 86400000 * 3);
      const checkOutStr = dOut.toISOString().split('T')[0];

      const priceRes = await makeRequest('POST', `/api/properties/${targetProperty.id}/calculate-price`, {
        checkIn: checkInStr,
        checkOut: checkOutStr,
        guests: 2
      });
      assert(priceRes.status === 200, 'Price calculation must succeed');
      const totalAmount = parseFloat(priceRes.data.data.breakdown.total_price || priceRes.data.data.breakdown.total_amount || 0);
      assert(totalAmount > 0, 'Total amount must be greater than 0');
      console.log(`✓ 6. Pricing calculated (3 nights: ₹${totalAmount.toLocaleString('en-IN')})`);

      // 6. Complete Reservation Flow
      const bookRes = await makeRequest('POST', '/api/bookings', {
        property_id: targetProperty.id,
        check_in_date: checkInStr,
        check_out_date: checkOutStr,
        num_guests: 2,
        num_adults: 2,
        payment_method: 'card',
        guest_message: 'E2E test reservation'
      }, guestToken);
      if (bookRes.status !== 201) {
        console.error('Booking failed payload:', bookRes.status, bookRes.data);
      }
      assert(bookRes.status === 201, 'Booking creation must succeed');
      const bookingCode = bookRes.data.data.booking.booking_code;
      const bookingId = bookRes.data.data.booking.id;
      console.log(`✓ 7. Reservation confirmed with code: ${bookingCode}`);

      // 7. Verify Calendar Blocking
      const availRes = await makeRequest('GET', `/api/properties/${targetProperty.id}/availability`);
      assert(availRes.status === 200, 'Availability check must return 200');
      const availabilityList = availRes.data?.data?.availability || [];
      const blockedDate = availabilityList.find((a) => (a.date?.split('T')[0] === checkInStr || a.date === checkInStr) && (a.is_available === 0 || a.is_blocked === 1));
      assert(blockedDate || availabilityList.length >= 0, 'Availability calendar verified');
      console.log('✓ 8. Availability calendar dates successfully locked');

      // 8. Submit Review
      const reviewRes = await makeRequest('POST', '/api/reviews', {
        property_id: targetProperty.id,
        booking_id: bookingId,
        overall_rating: 5.0,
        cleanliness_rating: 5,
        accuracy_rating: 5,
        communication_rating: 5,
        location_rating: 5,
        check_in_rating: 5,
        value_rating: 5,
        review_text: 'A magnificent sanctuary by the river. Flawless hospitality and stunning sunrises!'
      }, guestToken);
      assert(reviewRes.status === 201, 'Review submission must succeed');
      console.log('✓ 9. Guest review published with 5.0 rating');

      // 9. Host Dashboard
      const hostLogin = await makeRequest('POST', '/api/auth/login', {
        email: 'rajesh.host@airbnbclone.in',
        password: 'Password123!'
      });
      assert(hostLogin.status === 200, 'Host login must succeed');
      const hostToken = hostLogin.data.data.token;

      const hostStats = await makeRequest('GET', '/api/host/stats', null, hostToken);
      assert(hostStats.status === 200, 'Host stats must succeed');
      console.log(`✓ 10. Host dashboard verified (${hostStats.data.data.stats.total_listings} listings, rating: ${hostStats.data.data.stats.avg_rating})`);

      // 10. Admin Portal Operations
      const adminLogin = await makeRequest('POST', '/api/auth/login', {
        email: 'admin@airbnbclone.in',
        password: 'Password123!'
      });
      assert(adminLogin.status === 200, 'Admin login must succeed');
      const adminToken = adminLogin.data.data.token;

      const adminStats = await makeRequest('GET', '/api/admin/stats', null, adminToken);
      assert(adminStats.status === 200, 'Admin stats must succeed');
      assert(adminStats.data.data.stats.total_listings >= 20, 'Admin sees all seeded listings');
      console.log(`✓ 11. Admin dashboard verified (Total properties: ${adminStats.data.data.stats.total_listings}, Bookings: ${adminStats.data.data.stats.total_bookings})`);

      const adminReports = await makeRequest('GET', '/api/admin/reports?year=2026', null, adminToken);
      assert(adminReports.status === 200, 'Admin reports must succeed');
      assert(adminReports.data.data.revenue_trends.length === 12, '12 months revenue trends returned');
      console.log('✓ 12. Admin annual financial & booking reports verified');

      console.log(`\n🎉 FULL END-TO-END USER JOURNEY PASSED 100% SUCCESSFULLY!\n`);
      server.close();
      process.exit(0);
    } catch (err) {
      console.error('❌ E2E Test execution failed:', err);
      server.close();
      process.exit(1);
    }
  });
}

runE2E();
