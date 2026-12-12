const http = require('http');
const app = require('./server');

const TEST_PORT = 5008;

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
    console.log(`\n🧪 Starting Sprint 9 (Admin Panel) API Tests on port ${TEST_PORT}...\n`);

    try {
      // 1. Verify Non-admin Access is Rejected with 403
      const guestLogin = await makeRequest('POST', '/api/auth/login', {
        email: 'rajesh.host@airbnbclone.in',
        password: 'Password123!'
      });
      const nonAdminToken = guestLogin.data.data.token;

      const forbiddenRes = await makeRequest('GET', '/api/admin/stats', null, nonAdminToken);
      assert(forbiddenRes.status === 403, 'Non-admin user should get 403 Forbidden');
      console.log('✓ 1. Role-based access control verified: non-admin received 403 on /api/admin/stats');

      // 2. Admin Authentication
      const adminLogin = await makeRequest('POST', '/api/auth/login', {
        email: 'admin@airbnbclone.in',
        password: 'Password123!'
      });
      assert(adminLogin.status === 200, 'Admin login should succeed');
      const adminToken = adminLogin.data.data.token;
      assert(adminLogin.data.data.user.role === 'admin', 'User role must be admin');
      console.log('✓ 2. Admin logged in successfully with admin role');

      // 3. GET /api/admin/stats
      const statsRes = await makeRequest('GET', '/api/admin/stats', null, adminToken);
      assert(statsRes.status === 200, 'GET /api/admin/stats should return 200');
      const stats = statsRes.data.data.stats;
      assert(stats.total_users >= 1, 'Total users should be >= 1');
      assert(stats.total_listings >= 1, 'Total listings should be >= 1');
      console.log(`✓ 3. Admin stats verified (Users: ${stats.total_users}, Listings: ${stats.total_listings}, Bookings: ${stats.total_bookings}, Revenue: ₹${stats.total_revenue})`);

      // 4. GET /api/admin/users
      const usersRes = await makeRequest('GET', '/api/admin/users?limit=10', null, adminToken);
      assert(usersRes.status === 200, 'GET /api/admin/users should succeed');
      assert(Array.isArray(usersRes.data.data.users), 'Users must be an array');
      console.log(`✓ 4. GET /api/admin/users returned ${usersRes.data.data.users.length} users (Total: ${usersRes.data.data.total_count})`);

      // 5. PUT /api/admin/users/:id/role
      const targetUser = usersRes.data.data.users.find((u) => u.role === 'guest');
      if (targetUser) {
        const roleRes = await makeRequest('PUT', `/api/admin/users/${targetUser.id}/role`, { role: 'host' }, adminToken);
        assert(roleRes.status === 200, 'Role update should succeed');
        console.log(`✓ 5. PUT /api/admin/users/${targetUser.id}/role changed role to host`);
      }

      // 6. GET /api/admin/listings
      const listingsRes = await makeRequest('GET', '/api/admin/listings?limit=10', null, adminToken);
      assert(listingsRes.status === 200, 'GET /api/admin/listings should succeed');
      assert(Array.isArray(listingsRes.data.data.listings), 'Listings must be an array');
      console.log(`✓ 6. GET /api/admin/listings returned ${listingsRes.data.data.listings.length} listings`);

      // 7. PUT /api/admin/listings/:id/approve & feature
      const firstListing = listingsRes.data.data.listings[0];
      const approveRes = await makeRequest('PUT', `/api/admin/listings/${firstListing.id}/approve`, { is_approved: true }, adminToken);
      assert(approveRes.status === 200, 'Approve listing should succeed');
      const featureRes = await makeRequest('PUT', `/api/admin/listings/${firstListing.id}/feature`, { is_featured: true }, adminToken);
      assert(featureRes.status === 200, 'Feature listing should succeed');
      console.log(`✓ 7. Listing ${firstListing.id} approved and featured by admin`);

      // 8. GET /api/admin/bookings
      const bookingsRes = await makeRequest('GET', '/api/admin/bookings', null, adminToken);
      assert(bookingsRes.status === 200, 'GET /api/admin/bookings should succeed');
      console.log(`✓ 8. GET /api/admin/bookings returned ${bookingsRes.data.data.bookings.length} platform bookings`);

      // 9. GET /api/admin/reviews & moderate
      const reviewsRes = await makeRequest('GET', '/api/admin/reviews', null, adminToken);
      assert(reviewsRes.status === 200, 'GET /api/admin/reviews should succeed');
      if (reviewsRes.data.data.reviews.length > 0) {
        const revId = reviewsRes.data.data.reviews[0].id;
        const modRes = await makeRequest('PUT', `/api/admin/reviews/${revId}/moderate`, { status_flag: 1 }, adminToken);
        assert(modRes.status === 200, 'Moderate review should succeed');
        console.log(`✓ 9. Review moderation verified (Review ID ${revId})`);
      }

      // 10. Categories CRUD
      const catSlug = `test-cat-${Date.now()}`;
      const catCreate = await makeRequest('POST', '/api/admin/categories', {
        name: 'Luxury Villas',
        slug: catSlug,
        icon_url: 'https://cdn.example.com/icons/villas.svg',
        display_order: 10
      }, adminToken);
      assert(catCreate.status === 201, 'Create category should succeed');
      const createdCatId = catCreate.data.data.category.id;

      const catUpdate = await makeRequest('PUT', `/api/admin/categories/${createdCatId}`, {
        name: 'Ultra Luxury Villas',
        display_order: 15
      }, adminToken);
      assert(catUpdate.status === 200, 'Update category should succeed');
      console.log(`✓ 10. Category CRUD verified (Created & updated category ID ${createdCatId})`);

      // 11. Amenities CRUD
      const amenityCreate = await makeRequest('POST', '/api/admin/amenities', {
        name: 'Electric Vehicle Charger',
        icon_name: 'IoFlashOutline',
        category_group: 'Facilities'
      }, adminToken);
      assert(amenityCreate.status === 201, 'Create amenity should succeed');
      const createdAmenityId = amenityCreate.data.data.amenity.id;

      const amenityUpdate = await makeRequest('PUT', `/api/admin/amenities/${createdAmenityId}`, {
        name: 'Fast EV Charger'
      }, adminToken);
      assert(amenityUpdate.status === 200, 'Update amenity should succeed');
      console.log(`✓ 11. Amenity CRUD verified (Created & updated amenity ID ${createdAmenityId})`);

      // 12. Site Settings
      const settingsRes = await makeRequest('GET', '/api/admin/settings', null, adminToken);
      assert(settingsRes.status === 200, 'GET /api/admin/settings should succeed');
      assert(settingsRes.data.data.settings.length >= 5, 'Should return seeded site settings');

      const settingUpdate = await makeRequest('PUT', '/api/admin/settings/commission_percent', {
        value: '15.00'
      }, adminToken);
      assert(settingUpdate.status === 200, 'Update setting should succeed');
      console.log(`✓ 12. Site settings verified (Updated commission_percent to 15.00)`);

      // 13. Analytics Reports
      const reportsRes = await makeRequest('GET', '/api/admin/reports?year=2026', null, adminToken);
      assert(reportsRes.status === 200, 'GET /api/admin/reports should succeed');
      assert(Array.isArray(reportsRes.data.data.booking_trends), 'booking_trends must be array');
      assert(Array.isArray(reportsRes.data.data.revenue_trends), 'revenue_trends must be array');
      assert(Array.isArray(reportsRes.data.data.user_trends), 'user_trends must be array');
      assert(Array.isArray(reportsRes.data.data.top_listings), 'top_listings must be array');
      assert(Array.isArray(reportsRes.data.data.top_hosts), 'top_hosts must be array');
      console.log(`✓ 13. Analytics reports verified (Bookings, Revenue, Users, Top Listings, Top Hosts)`);

      console.log('\n🎉 ALL 13 SPRINT 9 ADMIN BACKEND TESTS PASSED!\n');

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
