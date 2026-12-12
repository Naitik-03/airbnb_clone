const http = require('http');
const app = require('./server');

function makeRequest(server, options, postData) {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const reqOptions = {
      hostname: '127.0.0.1',
      port,
      path: options.path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTestSuite() {
  console.log('--- STARTING SPRINT 3 PROPERTY CRUD API VERIFICATION ---');

  const server = app.listen(0);
  await new Promise((resolve) => server.on('listening', resolve));

  try {
    // 1. Register a test host user
    const testEmail = `host_test_${Date.now()}@airbnbclone.in`;
    const regRes = await makeRequest(
      server,
      { path: '/api/auth/register', method: 'POST' },
      {
        first_name: 'Pooja',
        last_name: 'Patel',
        email: testEmail,
        password: 'HostPassword123!',
        phone: `+9197${Math.floor(10000000 + Math.random() * 90000000)}`
      }
    );

    if (regRes.status !== 201 || !regRes.data.data.token) {
      throw new Error('Host user registration failed: ' + JSON.stringify(regRes.data));
    }
    const token = regRes.data.data.token;
    console.log('✓ Registered host user with JWT token');

    // 2. Fetch active categories and amenities to get sample IDs
    const catRes = await makeRequest(server, { path: '/api/categories' });
    const amenRes = await makeRequest(server, { path: '/api/amenities' });
    const catIds = catRes.data?.data?.categories?.slice(0, 2).map((c) => c.id) || [];
    const amenIds = amenRes.data?.data?.amenities?.slice(0, 3).map((a) => a.id) || [];
    console.log(`✓ Fetched active categories (${catIds.length}) & amenities (${amenIds.length})`);

    // 3. POST /api/properties (Full create)
    console.log('\n[TEST 1] Create Property (Multi-step payload)');
    const createRes = await makeRequest(
      server,
      {
        path: '/api/properties',
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      },
      {
        title: 'Tranquil Villa with Private Infinity Pool',
        description: 'Escape to a serene sanctuary nestled in the lush Western Ghats. Enjoy panoramic mountain views, private pool, and chef-curated meals.',
        property_type: 'villa',
        place_type: 'entire_place',
        address_line1: 'Hilltop Estate, Plot 42',
        address_line2: 'Tungarli Road',
        city: 'Lonavala',
        state: 'Maharashtra',
        country: 'India',
        pincode: '410401',
        latitude: 18.7547,
        longitude: 73.4062,
        max_guests: 8,
        bedrooms: 4,
        beds: 5,
        bathrooms: 4,
        price_per_night: 22000,
        cleaning_fee: 1500,
        weekly_discount: 10,
        monthly_discount: 20,
        check_in_time: '14:00:00',
        check_out_time: '11:00:00',
        min_nights: 2,
        max_nights: 30,
        cancellation_policy: 'flexible',
        category_ids: catIds,
        amenity_ids: amenIds,
        house_rules: [
          'No smoking indoors',
          'Quiet hours after 10:00 PM',
          'Pets allowed on request'
        ],
        images: [
          {
            image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914',
            caption: 'Exterior and pool',
            is_cover: 1,
            display_order: 0
          },
          {
            image_url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750',
            caption: 'Living room',
            is_cover: 0,
            display_order: 1
          }
        ]
      }
    );

    console.log('Create status:', createRes.status);
    if (createRes.status !== 201 || !createRes.data.data.property.id) {
      throw new Error('Create property failed: ' + JSON.stringify(createRes.data));
    }
    const propertyId = createRes.data.data.property.id;
    console.log(`✓ Property created with ID: ${propertyId}`);
    console.log(`✓ Attached ${createRes.data.data.property.images.length} images, ${createRes.data.data.property.amenities.length} amenities, ${createRes.data.data.property.rules.length} house rules`);

    // 4. Verify host role was set on user
    console.log('\n[TEST 2] Verify Host Role Auto-Upgrade');
    const meRes = await makeRequest(server, {
      path: '/api/auth/me',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (meRes.data.data.user.is_host !== 1) {
      throw new Error('User was not marked as host after listing creation');
    }
    console.log('✓ Host role automatically activated for property creator');

    // 5. GET /api/properties/:id (Public fetch)
    console.log(`\n[TEST 3] GET /api/properties/${propertyId}`);
    const getRes = await makeRequest(server, { path: `/api/properties/${propertyId}` });
    if (getRes.status !== 200 || getRes.data.data.property.city !== 'Lonavala') {
      throw new Error('Fetch property by ID failed');
    }
    console.log('✓ Property retrieved with host info:', getRes.data.data.property.host_first_name);

    // 6. GET /api/properties/host/my-listings (Host dashboard listings)
    console.log('\n[TEST 4] GET /api/properties/host/my-listings');
    const myListingsRes = await makeRequest(server, {
      path: '/api/properties/host/my-listings',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (myListingsRes.status !== 200 || myListingsRes.data.data.properties.length === 0) {
      throw new Error('Fetch host listings failed');
    }
    console.log(`✓ Found ${myListingsRes.data.data.properties.length} listing(s) for host`);

    // 7. PUT /api/properties/:id (Update)
    console.log('\n[TEST 5] PUT /api/properties/:id');
    const updateRes = await makeRequest(
      server,
      {
        path: `/api/properties/${propertyId}`,
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      },
      {
        title: 'Updated Luxury Villa with Heated Infinity Pool',
        price_per_night: 24500
      }
    );
    if (updateRes.status !== 200 || updateRes.data.data.property.price_per_night != 24500) {
      throw new Error('Update property failed: ' + JSON.stringify(updateRes.data));
    }
    console.log('✓ Property details updated successfully');

    // 8. DELETE /api/properties/:id (Soft delete)
    console.log('\n[TEST 6] DELETE /api/properties/:id (Soft Delete)');
    const deleteRes = await makeRequest(server, {
      path: `/api/properties/${propertyId}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (deleteRes.status !== 200) {
      throw new Error('Soft delete property failed: ' + JSON.stringify(deleteRes.data));
    }
    console.log('✓ Property soft deleted successfully (status_flag = 0)');

    // 9. Verify soft-deleted property is hidden
    console.log('\n[TEST 7] Verify soft-deleted property is not returned');
    const postDeleteGet = await makeRequest(server, { path: `/api/properties/${propertyId}` });
    if (postDeleteGet.status !== 404) {
      throw new Error('Soft-deleted property was still accessible!');
    }
    console.log('✓ Soft-deleted property correctly returns 404');

    console.log('\n🎉 ALL SPRINT 3 PROPERTY BACKEND TESTS PASSED! 🎉');
    server.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Property test error:', error);
    server.close();
    process.exit(1);
  }
}

runTestSuite();
