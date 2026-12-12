const assert = require('assert');
const app = require('./server');
const pool = require('./config/db');

let server;
const PORT = 5003;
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
  console.log('🧪 Starting Search & Property Detail API Tests...\n');

  try {
    // 1. Search default
    const resSearch = await request('/search');
    assert.strictEqual(resSearch.status, 200, 'Search should return 200');
    assert.strictEqual(resSearch.data.success, true);
    assert(Array.isArray(resSearch.data.data.properties), 'Properties should be an array');
    assert(resSearch.data.data.properties.length > 0, 'Should find seeded properties');
    console.log(`✓ 1. GET /api/search returns ${resSearch.data.data.properties.length} properties`);

    // 2. Search by location (Goa)
    const resGoa = await request('/search?location=Goa');
    assert.strictEqual(resGoa.status, 200);
    assert(resGoa.data.data.properties.length >= 1, 'Should find Goa property');
    assert(resGoa.data.data.properties.some(p => p.city.toLowerCase() === 'candolim' || p.state.toLowerCase() === 'goa'));
    console.log(`✓ 2. GET /api/search?location=Goa successfully returns filtered properties`);

    // 3. Search with price bounds
    const resPrice = await request('/search?minPrice=5000&maxPrice=15000');
    assert.strictEqual(resPrice.status, 200);
    for (const p of resPrice.data.data.properties) {
      const price = parseFloat(p.price_per_night);
      assert(price >= 5000 && price <= 15000, `Property price ${price} outside bounds`);
    }
    console.log(`✓ 3. GET /api/search?minPrice=5000&maxPrice=15000 filters within price bounds`);

    // 4. Search with guests filter
    const resGuests = await request('/search?guests=6');
    assert.strictEqual(resGuests.status, 200);
    for (const p of resGuests.data.data.properties) {
      assert(p.max_guests >= 6, `max_guests ${p.max_guests} should be >= 6`);
    }
    console.log(`✓ 4. GET /api/search?guests=6 filters by guest capacity`);

    // 5. Search Map
    const resMap = await request('/search/map');
    assert.strictEqual(resMap.status, 200);
    assert(Array.isArray(resMap.data.data), 'Map pins should be array');
    assert(resMap.data.data.length > 0, 'Should have map pins');
    assert(resMap.data.data[0].latitude !== null && resMap.data.data[0].longitude !== null);
    console.log(`✓ 5. GET /api/search/map returns ${resMap.data.data.length} map pins with coordinates`);

    // 6. Search Filters metadata
    const resFilters = await request('/search/filters');
    assert.strictEqual(resFilters.status, 200);
    assert(Array.isArray(resFilters.data.data.categories));
    assert(Array.isArray(resFilters.data.data.amenities));
    assert(Array.isArray(resFilters.data.data.propertyTypes));
    console.log(`✓ 6. GET /api/search/filters returns filter schema & options`);

    // 7. Full Property Detail
    const resDetail = await request('/properties/101/detail');
    assert.strictEqual(resDetail.status, 200);
    const prop = resDetail.data.data.property;
    assert.strictEqual(prop.id, 101);
    assert.strictEqual(prop.host_first_name, 'Rajesh');
    assert(Array.isArray(prop.images) && prop.images.length > 0, 'Should have images array');
    assert(Array.isArray(prop.amenities) && prop.amenities.length > 0, 'Should have amenities array');
    console.log(`✓ 7. GET /api/properties/101/detail returns full listing with ${prop.images.length} images & ${prop.amenities.length} amenities`);

    // 8. Price calculation
    const resPriceCalc = await request('/properties/101/calculate-price', {
      method: 'POST',
      body: JSON.stringify({
        checkIn: '2026-12-01',
        checkOut: '2026-12-05',
        guests: 4
      })
    });
    assert.strictEqual(resPriceCalc.status, 200);
    const breakdown = resPriceCalc.data.data.breakdown;
    assert.strictEqual(breakdown.num_nights, 4);
    assert.strictEqual(breakdown.base_price, '74000.00'); // 4 * 18500
    assert(parseFloat(breakdown.service_fee) > 0);
    assert(parseFloat(breakdown.taxes) > 0);
    assert(parseFloat(breakdown.total_price) > 0);
    console.log(`✓ 8. POST /api/properties/101/calculate-price returns detailed breakdown (Total: ₹${breakdown.total_price})`);

    // 9. Property availability range
    const resAvail = await request('/properties/101/availability');
    assert.strictEqual(resAvail.status, 200);
    assert(Array.isArray(resAvail.data.data.availability));
    console.log(`✓ 9. GET /api/properties/101/availability returns calendar ranges`);

    // 10. Property reviews
    const resReviews = await request('/properties/101/reviews');
    assert.strictEqual(resReviews.status, 200);
    assert(Array.isArray(resReviews.data.data.reviews));
    assert(resReviews.data.data.reviews.length >= 2, 'Should have seeded reviews');
    console.log(`✓ 10. GET /api/properties/101/reviews returns ${resReviews.data.data.reviews.length} reviews`);

    console.log('\n🎉 ALL 10 SEARCH & DETAIL TESTS PASSED!\n');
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
