const http = require('http');
const app = require('./server');

function makeRequest(server, path) {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const reqOptions = {
      hostname: '127.0.0.1',
      port,
      path,
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function runTestSuite() {
  console.log('--- STARTING SPRINT 4 HOMEPAGE & BROWSING API VERIFICATION ---');

  const server = app.listen(0);
  await new Promise((resolve) => server.on('listening', resolve));

  try {
    // 1. GET /api/home/featured
    console.log('\n[TEST 1] GET /api/home/featured');
    const featRes = await makeRequest(server, '/api/home/featured?limit=6&offset=0');
    console.log('Status:', featRes.status);
    console.log('Count:', featRes.data?.data?.count);
    if (featRes.status !== 200 || !featRes.data.success || featRes.data.data.properties.length === 0) {
      throw new Error('Featured properties query failed: ' + JSON.stringify(featRes.data));
    }
    const first = featRes.data.data.properties[0];
    console.log('First property:', first.title, '| City:', first.city, '| Images:', first.images.length);
    if (!Array.isArray(first.images) || first.images.length === 0) {
      throw new Error('Images array was not parsed properly');
    }
    console.log('✓ Featured properties endpoint returns valid data with image carousel array');

    // 2. GET /api/home/category/beachfront
    console.log('\n[TEST 2] GET /api/home/category/beachfront');
    const beachRes = await makeRequest(server, '/api/home/category/beachfront');
    console.log('Status:', beachRes.status);
    console.log('Beachfront count:', beachRes.data?.data?.count);
    if (beachRes.status !== 200 || !beachRes.data.success) {
      throw new Error('Category beachfront query failed');
    }
    console.log('✓ Category filtering by slug works as expected');

    // 3. GET /api/home/category/amazing-pools
    console.log('\n[TEST 3] GET /api/home/category/amazing-pools');
    const poolRes = await makeRequest(server, '/api/home/category/amazing-pools');
    console.log('Status:', poolRes.status);
    console.log('Pools count:', poolRes.data?.data?.count);
    if (poolRes.status !== 200 || !poolRes.data.success || poolRes.data.data.properties.length === 0) {
      throw new Error('Category amazing-pools query failed');
    }
    console.log('✓ Amazing pools category verified');

    // 4. GET /api/home/recent
    console.log('\n[TEST 4] GET /api/home/recent');
    const recRes = await makeRequest(server, '/api/home/recent?limit=4');
    console.log('Status:', recRes.status);
    console.log('Recent count:', recRes.data?.data?.count);
    if (recRes.status !== 200 || !recRes.data.success) {
      throw new Error('Recent properties query failed');
    }
    console.log('✓ Recent properties query verified');

    console.log('\n🎉 ALL SPRINT 4 HOMEPAGE BACKEND TESTS PASSED! 🎉');
    server.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test error:', error);
    server.close();
    process.exit(1);
  }
}

runTestSuite();
