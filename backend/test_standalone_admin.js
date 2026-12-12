/**
 * Standalone Admin Portal Integration & RBAC Verification Test Suite
 * Tests CORS with Port 5174, Authentication, RBAC Guardrails, and Admin SPs
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5011';
const ADMIN_ORIGIN = 'http://localhost:5174';

function request(method, pathName, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathName, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch {
          parsed = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🛡️  VERIFYING STANDALONE ADMIN PORTAL ON PORT 5011');
  console.log('======================================================\n');

  // Start test server on port 5011
  process.env.PORT = '5011';
  process.env.ADMIN_URL = 'http://localhost:5174';
  const expressApp = require('./server');
  const server = expressApp.listen(5011);

  await new Promise((r) => setTimeout(r, 800));

  try {
    // 1. CORS Preflight & Header Test for Admin Origin (5174)
    console.log('[TEST 1] CORS headers verification for Admin Origin (http://localhost:5174)...');
    const corsRes = await request('OPTIONS', '/api/admin/stats', {
      Origin: ADMIN_ORIGIN,
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'Authorization,Content-Type'
    });

    if (corsRes.headers['access-control-allow-origin'] !== ADMIN_ORIGIN) {
      throw new Error(`CORS origin mismatch. Expected ${ADMIN_ORIGIN}, got ${corsRes.headers['access-control-allow-origin']}`);
    }
    if (corsRes.headers['access-control-allow-credentials'] !== 'true') {
      throw new Error('CORS credentials not enabled for admin');
    }
    console.log('✓ 1. CORS allowed for Admin Origin (http://localhost:5174) with credentials: true');

    // 2. Admin Login
    console.log('\n[TEST 2] Authenticating as Admin (admin@airbnbclone.in)...');
    const loginRes = await request('POST', '/api/auth/login', { Origin: ADMIN_ORIGIN }, {
      email: 'admin@airbnbclone.in',
      password: 'Password123!'
    });

    if (loginRes.status !== 200 || !loginRes.data?.data?.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(loginRes.data)}`);
    }

    const adminToken = loginRes.data.data.token;
    const adminUser = loginRes.data.data.user;

    if (adminUser.role !== 'admin') {
      throw new Error(`Expected role 'admin', got '${adminUser.role}'`);
    }
    console.log(`✓ 2. Admin authenticated successfully: ${adminUser.first_name} (${adminUser.email}) [Role: ${adminUser.role}]`);

    // 3. RBAC Block Test with Host User (non-admin)
    console.log('\n[TEST 3] Testing strict RBAC blocking on non-admin user...');
    const guestLogin = await request('POST', '/api/auth/login', {}, {
      email: 'rajesh.host@airbnbclone.in',
      password: 'Password123!'
    });
    const guestToken = guestLogin.data?.data?.token;

    const forbiddenRes = await request('GET', '/api/admin/stats', {
      Authorization: `Bearer ${guestToken}`
    });

    if (forbiddenRes.status !== 403) {
      throw new Error(`Expected 403 Forbidden for non-admin, got ${forbiddenRes.status}`);
    }
    console.log('✓ 3. Non-admin account blocked with 403 Forbidden when accessing /api/admin/stats');

    const authHeaders = {
      Authorization: `Bearer ${adminToken}`,
      Origin: ADMIN_ORIGIN
    };

    // 4. Admin Dashboard Stats
    console.log('\n[TEST 4] GET /api/admin/stats (sp_admin_dashboard_stats)...');
    const statsRes = await request('GET', '/api/admin/stats', authHeaders);
    if (statsRes.status !== 200) throw new Error('Failed to fetch admin stats');
    const stats = statsRes.data?.data || statsRes.data;
    console.log(`✓ 4. Dashboard KPIs loaded: ${stats.total_users} Users, ${stats.total_listings} Listings, ${stats.total_bookings} Bookings, ₹${Number(stats.total_revenue).toLocaleString('en-IN')} GMV`);

    // 5. User Management List
    console.log('\n[TEST 5] GET /api/admin/users?page=1&limit=5 (sp_admin_user_list)...');
    const usersRes = await request('GET', '/api/admin/users?page=1&limit=5', authHeaders);
    if (usersRes.status !== 200) throw new Error('Failed to fetch users');
    const usersData = usersRes.data?.data || usersRes.data;
    console.log(`✓ 5. Users table loaded: ${usersData.users?.length} returned, Total: ${usersData.total_count}`);

    // 6. Listing Management List
    console.log('\n[TEST 6] GET /api/admin/listings?page=1&limit=5 (sp_admin_listing_list)...');
    const listingsRes = await request('GET', '/api/admin/listings?page=1&limit=5', authHeaders);
    if (listingsRes.status !== 200) throw new Error('Failed to fetch listings');
    const listingsData = listingsRes.data?.data || listingsRes.data;
    console.log(`✓ 6. Listings table loaded: ${listingsData.listings?.length} returned, Total: ${listingsData.total_count}`);

    // 7. Booking Management List
    console.log('\n[TEST 7] GET /api/admin/bookings?page=1&limit=5 (sp_admin_booking_list)...');
    const bookingsRes = await request('GET', '/api/admin/bookings?page=1&limit=5', authHeaders);
    if (bookingsRes.status !== 200) throw new Error('Failed to fetch bookings');
    const bookingsData = bookingsRes.data?.data || bookingsRes.data;
    console.log(`✓ 7. Bookings ledger loaded: ${bookingsData.bookings?.length} returned, Total: ${bookingsData.total_count}`);

    // 8. Review Moderation List
    console.log('\n[TEST 8] GET /api/admin/reviews?page=1&limit=5 (sp_admin_review_list)...');
    const reviewsRes = await request('GET', '/api/admin/reviews?page=1&limit=5', authHeaders);
    if (reviewsRes.status !== 200) throw new Error('Failed to fetch reviews');
    const reviewsData = reviewsRes.data?.data || reviewsRes.data;
    console.log(`✓ 8. Review moderation loaded: ${reviewsData.reviews?.length} returned, Total: ${reviewsData.total_count}`);

    // 9. Categories and Amenities Catalogs
    console.log('\n[TEST 9] GET /api/admin/categories & /api/admin/amenities...');
    const [catRes, amRes] = await Promise.all([
      request('GET', '/api/admin/categories', authHeaders),
      request('GET', '/api/admin/amenities', authHeaders)
    ]);
    if (catRes.status !== 200 || amRes.status !== 200) throw new Error('Failed to fetch catalogs');
    const catList = catRes.data?.data?.categories || catRes.data?.data || catRes.data;
    const amList = amRes.data?.data?.amenities || amRes.data?.data || amRes.data;
    console.log(`✓ 9. Catalogs loaded: ${Array.isArray(catList) ? catList.length : 'OK'} Categories, ${Array.isArray(amList) ? amList.length : 'OK'} Amenities`);

    // 10. Financial & BI Reports
    console.log('\n[TEST 10] GET /api/admin/reports...');
    const repRes = await request('GET', '/api/admin/reports?year=2026', authHeaders);
    if (repRes.status !== 200) throw new Error('Failed to fetch reports');
    const repData = repRes.data?.data || repRes.data;
    console.log(`✓ 10. Analytics reports loaded: ${repData.revenue_trends?.length} monthly revenue periods, ${repData.top_listings?.length} top listings`);

    // 11. Platform CMS & Settings
    console.log('\n[TEST 11] GET /api/admin/settings & /api/admin/banners & /api/admin/pages...');
    const [setRes, banRes, pageRes] = await Promise.all([
      request('GET', '/api/admin/settings', authHeaders),
      request('GET', '/api/admin/banners', authHeaders),
      request('GET', '/api/admin/pages', authHeaders)
    ]);
    if (setRes.status !== 200 || banRes.status !== 200 || pageRes.status !== 200) {
      throw new Error('Failed to fetch system settings/CMS');
    }
    console.log('✓ 11. System settings and CMS pages verified');

    // 12. Standalone Admin Static Artifacts Verification
    console.log('\n[TEST 12] Verifying standalone admin build artifacts in admin/dist/...');
    const adminDistPath = path.join(__dirname, '..', 'admin', 'dist', 'index.html');
    if (!fs.existsSync(adminDistPath)) {
      throw new Error(`admin/dist/index.html not found at ${adminDistPath}`);
    }
    const htmlContent = fs.readFileSync(adminDistPath, 'utf8');
    if (htmlContent.includes('.ts') || htmlContent.includes('.tsx')) {
      throw new Error('Detected unexpected TypeScript references in built HTML');
    }
    console.log(`✓ 12. Standalone admin production build verified (${(fs.statSync(adminDistPath).size)} bytes index.html, strictly pure JS)`);

    console.log('\n======================================================');
    console.log('🎉 ALL 12 STANDALONE ADMIN INTEGRATION TESTS PASSED!');
    console.log('======================================================\n');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('\n❌ Standalone Admin Test Failed:', err);
  process.exit(1);
});
